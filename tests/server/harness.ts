// Test harness: a throwaway database per test file on the LOCAL dev cluster, real migrations,
// real RLS, synthetic images only (no real people, no client photos).
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import sharp from 'sharp';
import { createApp } from '../../server/app.ts';
import { loadConfig } from '../../server/config.ts';
import { createDb } from '../../server/db/pool.ts';
import { dropDatabase, ensureDatabase, migrate, withDatabase } from '../../server/db/migrate.ts';
import { createDevMailer } from '../../server/mailer.ts';
import { createDevProvider } from '../../server/payments/dev.ts';
import { createLocalStorage } from '../../server/storage.ts';

export const ORIGIN = 'http://localhost:5173';

async function localEnv(): Promise<{ admin: string; serverPassword: string }> {
  const env = await readFile(new URL('../../.env.local', import.meta.url), 'utf8').catch(() => '');
  const admin = process.env.DATABASE_ADMIN_URL ?? /^DATABASE_ADMIN_URL=(.+)$/m.exec(env)?.[1]?.trim();
  if (!admin) throw new Error('No local Postgres. Run: npm run db:local && npm run db:setup');
  // ps_server is a cluster-wide role: reuse the dev password so tests never break the dev server.
  const existing = /^DATABASE_URL=postgres:\/\/ps_server:([A-Za-z0-9]+)@/m.exec(env)?.[1];
  return { admin, serverPassword: existing ?? randomBytes(18).toString('hex') };
}

export async function setup() {
  const { admin, serverPassword: password } = await localEnv();
  const dbName = `ps_test_${randomBytes(5).toString('hex')}`;
  await ensureDatabase(admin, dbName);
  await migrate(withDatabase(admin, dbName), password);
  const serverUrl = new URL(withDatabase(admin, dbName));
  serverUrl.username = 'ps_server';
  serverUrl.password = password;
  const config = loadConfig({
    APP_ENV: 'test', DATABASE_URL: serverUrl.toString(), APP_SECRET: randomBytes(48).toString('base64url'),
    PUBLIC_ORIGIN: ORIGIN, RP_ID: 'localhost', PAYMENTS_PROVIDER: 'dev', MAIL_TRANSPORT: 'dev-file',
  });
  const storageDir = await mkdtemp(join(tmpdir(), 'ps-storage-'));
  const db = createDb(config.DATABASE_URL, 20);
  const mailer = createDevMailer(null);
  const payments = createDevProvider(config.APP_SECRET);
  let ip = '198.51.100.1';
  const app = createApp({ config, db, storage: createLocalStorage(storageDir), mailer, payments, clientIp: () => ip });
  const superDb = new pg.Client({ connectionString: withDatabase(admin, dbName) });
  await superDb.connect();
  return {
    app, db, config, mailer, payments, superDb, storageDir, serverUrl: serverUrl.toString(),
    setIp: (v: string) => { ip = v; },
    async close() {
      await superDb.end();
      await db.close();
      await dropDatabase(admin, dbName);
      await rm(storageDir, { recursive: true, force: true });
    },
  };
}

export type Harness = Awaited<ReturnType<typeof setup>>;

export interface CallOpts { cookie?: string | null; json?: unknown; headers?: Record<string, string>; origin?: string | null; body?: RequestInit['body'] }
export async function call(h: Harness, method: string, path: string, o: CallOpts = {}) {
  const headers: Record<string, string> = { ...(o.headers ?? {}) };
  if (o.origin !== null) headers.origin = o.origin ?? ORIGIN;
  if (o.cookie) headers.cookie = o.cookie;
  let body = o.body;
  if (o.json !== undefined) { headers['content-type'] = 'application/json'; body = JSON.stringify(o.json); }
  const res = await h.app.request(path, { method, headers, body });
  const type = res.headers.get('content-type') ?? '';
  const data = type.includes('json') ? await res.json() : null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test responses are asserted field by field
  return { res, status: res.status, data: data as Record<string, any> };
}

export async function login(h: Harness, email: string): Promise<string> {
  const r1 = await call(h, 'POST', '/api/auth/otp/request', { json: { email } });
  if (r1.status !== 202) throw new Error(`otp request ${r1.status}`);
  const msg = h.mailer.outbox().filter((m) => m.to === email).at(-1);
  const code = /(\d{6})/.exec(msg?.text ?? '')?.[1];
  const r2 = await call(h, 'POST', '/api/auth/otp/verify', { json: { email, code } });
  if (r2.status !== 200) throw new Error(`otp verify ${r2.status}`);
  const set = r2.res.headers.get('set-cookie') ?? '';
  return set.split(';')[0]!;
}

export async function makeStaff(h: Harness, email: string) {
  const cookie = await login(h, email);
  await h.superDb.query(`INSERT INTO ps.staff_roles (user_id, role) SELECT id, 'operator' FROM ps.users WHERE email = $1`, [email]);
  return cookie;
}

/** Synthetic test image: a gradient with a label and fake EXIF (incl. GPS-like tags) to prove stripping. */
export async function syntheticJpeg(seed: number, withGps = true): Promise<Buffer> {
  const w = 1200, h = 800;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${seed * 47 % 360},40%,30%)"/>
    <stop offset="1" stop-color="hsl(${(seed * 47 + 120) % 360},50%,12%)"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <text x="60" y="${h / 2}" font-size="64" font-family="sans-serif" fill="#fff">AMOSTRA SINTÉTICA #${seed}</text></svg>`;
  let img = sharp(Buffer.from(svg)).jpeg({ quality: 85 });
  if (withGps) {
    img = img.withExif({
      IFD0: { Make: 'SyntheticCam', Model: 'TEST-0', Software: 'ps-tests' },
      IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '23/1 33/1 0/1', GPSLongitudeRef: 'W', GPSLongitude: '46/1 38/1 0/1' },
    });
  }
  return img.toBuffer();
}

export async function upload(h: Harness, cookie: string, eventId: string, files: { name: string; data: Buffer; type?: string }[]) {
  const fd = new FormData();
  for (const f of files) fd.append('files', new File([new Uint8Array(f.data)], f.name, { type: f.type ?? 'image/jpeg' }));
  return call(h, 'POST', `/api/admin/events/${eventId}/photos`, { cookie, body: fd });
}

/** Staff sets up: event (public), price, N photos, one session linked to the first `link` photos, published. */
export async function seedEvent(h: Harness, staff: string, opts: { slug: string; photos: number; link: number; cents?: number }) {
  const ev = await call(h, 'POST', '/api/admin/events', { cookie: staff, json: { slug: opts.slug, name: `Evento ${opts.slug}`, visibility: 'public' } });
  const eventId = ev.data.id as string;
  await call(h, 'PUT', `/api/admin/events/${eventId}/price`, { cookie: staff, json: { cents: opts.cents ?? 2500 } });
  const files = await Promise.all(Array.from({ length: opts.photos }, async (_, i) => ({ name: `IMG_${opts.slug}_${i}.jpg`, data: await syntheticJpeg(i + opts.slug.length * 10) })));
  const up = await upload(h, staff, eventId, files);
  const photoIds = (up.data.results as { id: string }[]).map((r) => r.id);
  const s = await call(h, 'POST', `/api/admin/events/${eventId}/sessions`, { cookie: staff, json: { label: 'mesa 1', ttlDays: 7 } });
  await call(h, 'POST', `/api/admin/sessions/${s.data.id}/photos`, { cookie: staff, json: { photoIds: photoIds.slice(0, opts.link) } });
  await call(h, 'POST', '/api/admin/photos/state', { cookie: staff, json: { photoIds, state: 'reviewed' } });
  await call(h, 'POST', '/api/admin/photos/state', { cookie: staff, json: { photoIds, state: 'published' } });
  return { eventId, photoIds, sessionId: s.data.id as string, code: s.data.code as string };
}

export const idem = () => randomBytes(16).toString('hex');
