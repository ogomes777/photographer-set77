// Applies db/migrations/*.sql in order to a target database using an ADMIN connection.
// Dev/test only. Refuses to run when APP_ENV=production unless MIGRATE_ALLOW_PRODUCTION=yes
// (which must never be set without written authorization).
import { readdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const MIGRATIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'db', 'migrations');

export async function ensureDatabase(adminUrl: string, dbName: string): Promise<void> {
  if (!/^[a-z0-9_]{1,60}$/.test(dbName)) throw new Error('invalid database name');
  const client = new pg.Client({ connectionString: adminUrl });
  await client.connect();
  try {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
    if (!rowCount) await client.query(`CREATE DATABASE ${dbName}`);
  } finally {
    await client.end();
  }
}

export async function dropDatabase(adminUrl: string, dbName: string): Promise<void> {
  if (!/^[a-z0-9_]{1,60}$/.test(dbName)) throw new Error('invalid database name');
  const client = new pg.Client({ connectionString: adminUrl });
  await client.connect();
  try {
    await client.query(`DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)`);
  } finally {
    await client.end();
  }
}

export function withDatabase(url: string, dbName: string): string {
  const u = new URL(url);
  u.pathname = `/${dbName}`;
  return u.toString();
}

/** Applies pending migrations; sets the ps_server login password. Returns applied names. */
export async function migrate(adminDbUrl: string, serverPassword: string): Promise<string[]> {
  if (process.env.APP_ENV === 'production' && process.env.MIGRATE_ALLOW_PRODUCTION !== 'yes') {
    throw new Error('refusing to migrate a production database without explicit authorization');
  }
  const client = new pg.Client({ connectionString: adminDbUrl });
  await client.connect();
  const applied: string[] = [];
  try {
    await client.query(`CREATE SCHEMA IF NOT EXISTS ps_meta;
      CREATE TABLE IF NOT EXISTS ps_meta.migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());
      REVOKE ALL ON SCHEMA ps_meta FROM PUBLIC;`);
    const files = (await readdir(MIGRATIONS_DIR)).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort();
    // Roles are cluster-wide; serialize concurrent migrators.
    await client.query('SELECT pg_advisory_lock(777001)');
    for (const file of files) {
      const { rowCount } = await client.query('SELECT 1 FROM ps_meta.migrations WHERE name = $1', [file]);
      if (rowCount) continue;
      const sql = await readFile(join(MIGRATIONS_DIR, file), 'utf8');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO ps_meta.migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        applied.push(file);
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`migration ${file} failed: ${(err as Error).message}`, { cause: err });
      }
    }
    if (!/^[A-Za-z0-9]{24,}$/.test(serverPassword)) throw new Error('ps_server password must be >=24 alphanumerics');
    await client.query(`ALTER ROLE ps_server PASSWORD '${serverPassword}'`);
    await client.query(`GRANT CONNECT ON DATABASE ${client.database} TO ps_server`);
    await client.query('SELECT pg_advisory_unlock(777001)');
  } finally {
    await client.end();
  }
  return applied;
}
