import { readdir, readFile } from 'node:fs/promises';
import { createPool } from './db.ts';

// Applied migrations are recorded so the command is idempotent.
export function selectPendingMigrations(files: string[], applied: string[]): string[] {
  const appliedSet = new Set(applied);
  return files.filter((file) => file.endsWith('.sql') && !appliedSet.has(file)).sort();
}

export async function runMigrations(): Promise<number> {
  const pool = createPool();
  const client = await pool.connect();
  let appliedCount = 0;

  try {
    await client.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
    );

    const directory = new URL('../migrations/', import.meta.url);
    const files = await readdir(directory);
    const applied = await client.query<{ name: string }>('SELECT name FROM schema_migrations');
    const pending = selectPendingMigrations(
      files,
      applied.rows.map((row) => row.name),
    );

    for (const file of pending) {
      const sql = await readFile(new URL(file, directory), 'utf8');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        appliedCount += 1;
        console.log(`Applied ${file}`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }
  } finally {
    client.release();
  }

  return appliedCount;
}

if (import.meta.main) {
  runMigrations()
    .then((count) => {
      console.log(count === 0 ? 'Database is up to date' : `Applied ${count} migration(s)`);
    })
    .catch((error) => {
      console.error('Migration failed:', error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}
