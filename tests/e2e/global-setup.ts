import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import pg from 'pg';

/** Seeds a fresh synthetic event and exposes its one-time code to the specs via env. */
export default async function globalSetup() {
  const env = readFileSync('.env.local', 'utf8');
  const admin = /^DATABASE_ADMIN_URL=(.+)$/m.exec(env)?.[1];
  const dbName = new URL(/^DATABASE_URL=(.+)$/m.exec(env)?.[1] ?? 'postgres://x/photographer_set').pathname.slice(1);
  if (!admin || !/@(127\.0\.0\.1|localhost):/.test(admin)) throw new Error('E2E needs the local dev database');
  // Every E2E sign-in comes from 127.0.0.1; reset the dev DB's counters so the real limits
  // (unchanged) apply per run rather than accumulating across runs. Local dev DB only.
  const c = new pg.Client({ connectionString: admin.replace(/\/[^/]*$/, `/${dbName}`) });
  await c.connect();
  await c.query('DELETE FROM ps.rate_limits');
  await c.end();
  // Fresh synthetic staff address per run.
  const staff = `equipe-e2e-${Date.now().toString(36)}@example.test`;
  execFileSync('npm', ['run', '-s', 'db:seed'], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, DEV_STAFF_EMAIL: staff } });
  const seed = Object.fromEntries(readFileSync('var/dev-seed.txt', 'utf8').trim().split('\n').map((l) => l.split(/=(.*)/s).slice(0, 2)));
  process.env.E2E_CODE = seed.code;
  process.env.E2E_STAFF = seed.staff;
}
