/**
 * Runs the plain SQL files in /db.
 *
 *   node scripts/db.ts migrate   Applies new files from db/migrations, once each, in name order.
 *   node scripts/db.ts seed      Runs every file in db/seeds, in name order (they must be idempotent).
 *
 * Each file runs in its own transaction. An advisory lock stops two runs at the same time.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';

const DB_DIR = path.resolve(import.meta.dirname, '../../../db');
const LOCK_ID = 727_001;

type Command = 'migrate' | 'seed';

async function listSqlFiles(dir: string): Promise<string[]> {
  const files = await readdir(dir);
  return files.filter((f) => f.endsWith('.sql')).sort();
}

async function runFile(
  client: pg.Client,
  file: string,
  after?: () => Promise<void>,
) {
  const sql = await readFile(file, 'utf8');
  await client.query('BEGIN');
  try {
    await client.query(sql);
    await after?.();
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw new Error(
      `Failed in ${path.basename(file)}: ${(error as Error).message}`,
    );
  }
}

async function migrate(client: pg.Client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
  const { rows } = await client.query<{ name: string }>(
    'SELECT name FROM schema_migrations',
  );
  const applied = new Set(rows.map((r) => r.name));

  const dir = path.join(DB_DIR, 'migrations');
  const pending = (await listSqlFiles(dir)).filter(
    (name) => !applied.has(name),
  );

  for (const name of pending) {
    await runFile(client, path.join(dir, name), async () => {
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [
        name,
      ]);
    });
    console.log(`  applied  ${name}`);
  }
  console.log(
    pending.length ? `Done: ${pending.length} migration(s).` : 'Up to date.',
  );
}

async function seed(client: pg.Client) {
  const dir = path.join(DB_DIR, 'seeds');
  for (const name of await listSqlFiles(dir)) {
    await runFile(client, path.join(dir, name));
    console.log(`  seeded   ${name}`);
  }
}

async function main() {
  const command = process.argv[2] as Command | undefined;
  if (command !== 'migrate' && command !== 'seed') {
    throw new Error('Usage: node scripts/db.ts <migrate|seed>');
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString)
    throw new Error('DATABASE_URL is not set (see apps/api/.env.example).');

  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [LOCK_ID]);
    await (command === 'migrate' ? migrate(client) : seed(client));
  } finally {
    await client
      .query('SELECT pg_advisory_unlock($1)', [LOCK_ID])
      .catch(() => {});
    await client.end();
  }
}

main().catch((error: unknown) => {
  console.error((error as Error).message);
  process.exit(1);
});
