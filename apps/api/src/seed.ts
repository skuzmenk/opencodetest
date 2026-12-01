import { readFile } from 'node:fs/promises';
import { createPool, insertEquipmentIfMissing } from './db.ts';
import { parseSeedFile } from './seed-data.ts';

// Loads sample equipment from data/seed.json. Safe to run repeatedly: rows are
// skipped when their stable id already exists. installQuotes are not loaded yet.
export async function runSeed(): Promise<{ inserted: number; skipped: number }> {
  const raw = await readFile(new URL('../../../data/seed.json', import.meta.url), 'utf8');
  const items = parseSeedFile(JSON.parse(raw));

  const pool = createPool();
  const client = await pool.connect();
  let inserted = 0;

  try {
    await client.query('BEGIN');
    for (const item of items) {
      if (await insertEquipmentIfMissing(item, client)) {
        inserted += 1;
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  return { inserted, skipped: items.length - inserted };
}

if (import.meta.main) {
  runSeed()
    .then(({ inserted, skipped }) => {
      console.log(`Seed complete: ${inserted} inserted, ${skipped} already present`);
    })
    .catch((error) => {
      console.error('Seeding failed:', error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}
