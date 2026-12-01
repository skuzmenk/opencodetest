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

export type AdminEquipment = Equipment & { isActive: boolean };

export interface PanelInput {
  type: 'panel';
  brand: string;
  model: string;
  price: number;
  wattage: number;
  widthMm: number;
  heightMm: number;
}

export interface InverterInput {
  type: 'inverter';
  brand: string;
  model: string;
  price: number;
  maxAcKw: number;
  phases: number;
}

export type EquipmentInput = PanelInput | InverterInput;

export interface EquipmentRow {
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
  is_active?: boolean;
}

let pool: Pool | undefined;

// Hosted Postgres (Neon, Supabase) requires TLS. Local Postgres usually does not
// support it, so a localhost connection stays unencrypted unless sslmode asks for TLS.
export function resolveSsl(
  connectionString: string,
): { rejectUnauthorized: boolean } | undefined {
  if (/[?&]sslmode=disable\b/.test(connectionString)) {
    return undefined;
  }

  if (/[?&]sslmode=(require|verify-ca|verify-full)\b/.test(connectionString)) {
    return { rejectUnauthorized: false };
  }

  if (/@(localhost|127\.0\.0\.1|\[::1\])(?::|\/)/.test(connectionString)) {
    return undefined;
  }

  return { rejectUnauthorized: false };
}

export function createPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set');
    }

    pool = new Pool({ connectionString, ssl: resolveSsl(connectionString) });
  }

  return pool;
}

// The table check constraint guarantees the type-specific columns are set. A row that
// breaks that promise is corrupt data, so mapping fails loudly instead of returning 0.
function requiredNumber(value: number | null, column: string): number {
  if (value === null) {
    throw new Error(`Equipment row is missing ${column}`);
  }

  return value;
}

// `numeric` columns come back from pg as strings.
function requiredNumericString(value: string | null, column: string): string {
  if (value === null) {
    throw new Error(`Equipment row is missing ${column}`);
  }

  return value;
}

// Panel and inverter rows share one table; the type decides which columns are used.
export function mapEquipmentRow(row: EquipmentRow): Equipment {
  if (row.type === 'panel') {
    return {
      id: row.id,
      type: 'panel',
      brand: row.brand,
      model: row.model,
      price: Number(row.price),
      wattage: requiredNumber(row.wattage, 'wattage'),
      widthMm: requiredNumber(row.width_mm, 'width_mm'),
      heightMm: requiredNumber(row.height_mm, 'height_mm'),
    };
  }

  return {
    id: row.id,
    type: 'inverter',
    brand: row.brand,
    model: row.model,
    price: Number(row.price),
    maxAcKw: Number(requiredNumericString(row.max_ac_kw, 'max_ac_kw')),
    phases: requiredNumber(row.phases, 'phases'),
  };
}

export function mapAdminEquipmentRow(row: EquipmentRow): AdminEquipment {
  return { ...mapEquipmentRow(row), isActive: row.is_active ?? true };
}

// Read-only catalog for the calculator. Archived items are hidden.
export async function listActiveEquipment(): Promise<Equipment[]> {
  const result = await createPool().query<EquipmentRow>(
    `SELECT id, type, brand, model, price, wattage, width_mm, height_mm, max_ac_kw, phases
       FROM equipment
      WHERE is_active = true
      ORDER BY type, brand, model`,
  );

  return result.rows.map(mapEquipmentRow);
}

// Admin catalog: every row, including archived equipment.
export async function listAllEquipment(): Promise<AdminEquipment[]> {
  const result = await createPool().query<EquipmentRow>(
    `SELECT id, type, brand, model, price, wattage, width_mm, height_mm, max_ac_kw, phases, is_active
       FROM equipment
      ORDER BY type, brand, model`,
  );

  return result.rows.map(mapAdminEquipmentRow);
}

export async function createEquipment(input: EquipmentInput): Promise<AdminEquipment> {
  const result =
    input.type === 'panel'
      ? await createPool().query<EquipmentRow>(
          `INSERT INTO equipment (id, type, brand, model, price, wattage, width_mm, height_mm)
           VALUES ($1, 'panel', $2, $3, $4, $5, $6, $7)
           RETURNING *`,
          [
            crypto.randomUUID(),
            input.brand,
            input.model,
            input.price,
            input.wattage,
            input.widthMm,
            input.heightMm,
          ],
        )
      : await createPool().query<EquipmentRow>(
          `INSERT INTO equipment (id, type, brand, model, price, max_ac_kw, phases)
           VALUES ($1, 'inverter', $2, $3, $4, $5, $6)
           RETURNING *`,
          [crypto.randomUUID(), input.brand, input.model, input.price, input.maxAcKw, input.phases],
        );

  return mapAdminEquipmentRow(result.rows[0]);
}

export async function updateEquipment(
  id: string,
  input: EquipmentInput,
): Promise<AdminEquipment | null> {
  const result =
    input.type === 'panel'
      ? await createPool().query<EquipmentRow>(
          `UPDATE equipment
              SET brand = $2, model = $3, price = $4, wattage = $5,
                  width_mm = $6, height_mm = $7
            WHERE id = $1
            RETURNING *`,
          [id, input.brand, input.model, input.price, input.wattage, input.widthMm, input.heightMm],
        )
      : await createPool().query<EquipmentRow>(
          `UPDATE equipment
              SET brand = $2, model = $3, price = $4, max_ac_kw = $5, phases = $6
            WHERE id = $1
            RETURNING *`,
          [id, input.brand, input.model, input.price, input.maxAcKw, input.phases],
        );

  return result.rows[0] ? mapAdminEquipmentRow(result.rows[0]) : null;
}

export async function setEquipmentActive(
  id: string,
  isActive: boolean,
): Promise<AdminEquipment | null> {
  const result = await createPool().query<EquipmentRow>(
    `UPDATE equipment SET is_active = $2 WHERE id = $1 RETURNING *`,
    [id, isActive],
  );

  return result.rows[0] ? mapAdminEquipmentRow(result.rows[0]) : null;
}

export async function equipmentTypeById(id: string): Promise<'panel' | 'inverter' | null> {
  const result = await createPool().query<{ type: 'panel' | 'inverter' }>(
    `SELECT type FROM equipment WHERE id = $1`,
    [id],
  );

  return result.rows[0]?.type ?? null;
}

// Seed rows are insert-or-skip on the stable id, so running the seed twice is safe.
export interface Queryable {
  query(text: string, values?: unknown[]): Promise<{ rows: Array<{ id: string }> }>;
}

export async function insertEquipmentIfMissing(
  row: EquipmentInput & { id: string; isActive: boolean },
  executor: Queryable = createPool(),
): Promise<boolean> {
  const result = await executor.query(
    `INSERT INTO equipment
       (id, type, brand, model, price, wattage, width_mm, height_mm, max_ac_kw, phases, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (id) DO NOTHING
     RETURNING id`,
    row.type === 'panel'
      ? [
          row.id,
          row.type,
          row.brand,
          row.model,
          row.price,
          row.wattage,
          row.widthMm,
          row.heightMm,
          null,
          null,
          row.isActive,
        ]
      : [
          row.id,
          row.type,
          row.brand,
          row.model,
          row.price,
          null,
          null,
          null,
          row.maxAcKw,
          row.phases,
          row.isActive,
        ],
  );

  return result.rows.length > 0;
}
