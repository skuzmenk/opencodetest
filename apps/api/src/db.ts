import { Pool } from 'pg';

// One small module for all database access (see docs/architecture/backend.md).
// Routes call these plain functions; SQL stays here.

export interface PanelEquipment {
  id: string;
  type: 'panel';
  brand: string;
  model: string;
  price: number;
  wattage: number;
  widthMm: number;
  heightMm: number;
}

export interface InverterEquipment {
  id: string;
  type: 'inverter';
  brand: string;
  model: string;
  price: number;
  maxAcKw: number;
  phases: number;
}

export type Equipment = PanelEquipment | InverterEquipment;

interface EquipmentRow {
  id: string;
  type: 'panel' | 'inverter';
  brand: string;
  model: string;
  // pg returns numeric columns as strings so no precision is lost.
  price: string;
  wattage: number | null;
  width_mm: number | null;
  height_mm: number | null;
  max_ac_kw: string | null;
  phases: number | null;
}

let pool: Pool | undefined;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set');
    }

    // Hosted Postgres (Neon) requires TLS. The connection string asks for it.
    const ssl = /[?&]sslmode=require\b/.test(connectionString)
      ? { rejectUnauthorized: false }
      : undefined;

    pool = new Pool({ connectionString, ssl });
  }

  return pool;
}

// Read-only catalog for the calculator. Archived items are hidden.
export async function listActiveEquipment(): Promise<Equipment[]> {
  const result = await getPool().query<EquipmentRow>(
    `SELECT id, type, brand, model, price, wattage, width_mm, height_mm, max_ac_kw, phases
       FROM equipment
      WHERE is_active = true
      ORDER BY type, brand, model`,
  );

  return result.rows.map((row) =>
    row.type === 'panel'
      ? {
          id: row.id,
          type: 'panel',
          brand: row.brand,
          model: row.model,
          price: Number(row.price),
          wattage: row.wattage ?? 0,
          widthMm: row.width_mm ?? 0,
          heightMm: row.height_mm ?? 0,
        }
      : {
          id: row.id,
          type: 'inverter',
          brand: row.brand,
          model: row.model,
          price: Number(row.price),
          maxAcKw: Number(row.max_ac_kw),
          phases: row.phases ?? 1,
        },
  );
}
