// Dev helper: creates the local database, applies migrations and writes DATABASE_URL
// (login role ps_server) into .env.local. Never points at a hosted database.
import { randomBytes } from 'node:crypto';
import { readFile, writeFile, chmod } from 'node:fs/promises';
import { ensureDatabase, migrate, withDatabase } from '../server/db/migrate.ts';

const admin = process.env.DATABASE_ADMIN_URL;
if (!admin) throw new Error('DATABASE_ADMIN_URL missing: run `npm run db:local` first');
const host = new URL(admin).hostname;
if (host !== '127.0.0.1' && host !== 'localhost') throw new Error('db:setup only targets a local cluster');

const dbName = process.env.DB_NAME ?? 'photographer_set';
const envPath = new URL('../.env.local', import.meta.url);
let env = '';
try { env = await readFile(envPath, 'utf8'); } catch { /* new file */ }
const existing = /^DATABASE_URL=postgres:\/\/ps_server:([A-Za-z0-9]+)@/m.exec(env)?.[1];
const password = existing ?? randomBytes(24).toString('base64').replace(/[^A-Za-z0-9]/g, '').padEnd(28, 'x');

await ensureDatabase(admin, dbName);
const applied = await migrate(withDatabase(admin, dbName), password);
const url = new URL(admin);
url.username = 'ps_server';
url.password = password;
url.pathname = `/${dbName}`;
if (!existing) {
  env += `${env.endsWith('\n') || !env ? '' : '\n'}DATABASE_URL=${url.toString()}\n`;
  await writeFile(envPath, env);
  await chmod(envPath, 0o600);
}
console.log(`database ${dbName}: ${applied.length ? `applied ${applied.join(', ')}` : 'up to date'}`);

// Dev-only defaults (never used for staging/production; those come from the host's secret store).
let env2 = await readFile(envPath, 'utf8');
const defaults: Record<string, string> = {
  APP_ENV: 'development',
  APP_SECRET: randomBytes(48).toString('base64url'),
  PUBLIC_ORIGIN: 'http://localhost:5173',
  RP_ID: 'localhost',
  PAYMENTS_PROVIDER: 'dev',
  MAIL_TRANSPORT: 'dev-file',
};
for (const [k, v] of Object.entries(defaults)) {
  if (!new RegExp(`^${k}=`, 'm').test(env2)) env2 += `${k}=${v}\n`;
}
await writeFile(envPath, env2);
await chmod(envPath, 0o600);
