// DEV-ONLY seed: synthetic images (gradients with "AMOSTRA SINTÉTICA"), no people, no client
// photos. Creates a staff account, a test event with a TEST price, one session and prints its
// redemption code. Refuses to run outside APP_ENV=development or against a non-local database.
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import sharp from 'sharp';
import { createApp } from '../server/app.ts';
import { loadConfig } from '../server/config.ts';
import { createDb } from '../server/db/pool.ts';
import { createDevMailer } from '../server/mailer.ts';
import { createDevProvider } from '../server/payments/dev.ts';
import { createLocalStorage } from '../server/storage.ts';

const config = loadConfig();
if (config.APP_ENV !== 'development') throw new Error('seed-dev runs only with APP_ENV=development');
const host = new URL(config.DATABASE_URL).hostname;
if (host !== '127.0.0.1' && host !== 'localhost') throw new Error('seed-dev only targets a local database');

const STAFF = process.env.DEV_STAFF_EMAIL ?? 'equipe@example.test';
const db = createDb(config.DATABASE_URL);
const mailer = createDevMailer(null);
const app = createApp({ config, db, storage: createLocalStorage(resolve(config.STORAGE_DIR)), mailer, payments: createDevProvider(config.APP_SECRET), clientIp: () => '127.0.0.1' });
const origin = new URL(config.PUBLIC_ORIGIN).origin;

async function call(method: string, path: string, cookie: string | null, json?: unknown, body?: FormData) {
  const headers: Record<string, string> = { origin };
  if (cookie) headers.cookie = cookie;
  if (json !== undefined) headers['content-type'] = 'application/json';
  const res = await app.request(path, { method, headers, body: body ?? (json !== undefined ? JSON.stringify(json) : undefined) });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dev script reading our own API's JSON
  const data = ((res.headers.get('content-type') ?? '').includes('json') ? await res.json() : null) as Record<string, any>;
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${JSON.stringify(data)}`);
  return { res, data };
}

await call('POST', '/api/auth/otp/request', null, { email: STAFF });
const code = /(\d{6})/.exec(mailer.outbox().at(-1)!.text)![1];
const login = await call('POST', '/api/auth/otp/verify', null, { email: STAFF, code });
const cookie = login.res.headers.get('set-cookie')!.split(';')[0]!;

const admin = new pg.Client({ connectionString: process.env.DATABASE_ADMIN_URL!.replace(/\/[^/]*$/, `/${new URL(config.DATABASE_URL).pathname.slice(1)}`) });
await admin.connect();
await admin.query(`INSERT INTO ps.staff_roles (user_id, role) SELECT id, 'admin' FROM ps.users WHERE email = $1 ON CONFLICT DO NOTHING`, [STAFF]);
await admin.end();

const slug = `laboratorio-sintetico-${Date.now().toString(36)}`;
const ev = await call('POST', '/api/admin/events', cookie, { slug, name: 'Laboratório · evento sintético (dev)', city: 'Ambiente de teste', visibility: 'unlisted' });
const eventId = ev.data.id as string;
await call('PUT', `/api/admin/events/${eventId}/price`, cookie, { cents: 100 }); // TEST value, not a real price

const fd = new FormData();
for (let i = 0; i < 6; i++) {
  const hue = (i * 53 + 12) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1200">
    <defs><radialGradient id="g" cx="${30 + i * 8}%" cy="45%" r="75%"><stop offset="0" stop-color="hsl(${hue},55%,42%)"/><stop offset="1" stop-color="#0b0b0d"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <circle cx="${600 + i * 90}" cy="560" r="${120 + i * 10}" fill="none" stroke="#efede8" stroke-opacity=".35" stroke-width="3"/>
    <text x="90" y="1110" font-family="sans-serif" font-size="54" fill="#efede8" fill-opacity=".85">AMOSTRA SINTÉTICA ${String(i + 1).padStart(2, '0')} · não é fotografia</text></svg>`;
  const buf = await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
  fd.append('files', new File([new Uint8Array(buf)], `SYN_${String(i + 1).padStart(4, '0')}.jpg`, { type: 'image/jpeg' }));
}
const up = await call('POST', `/api/admin/events/${eventId}/photos`, cookie, undefined, fd);
const photoIds = (up.data.results as { id: string }[]).map((r) => r.id);
const s = await call('POST', `/api/admin/events/${eventId}/sessions`, cookie, { label: 'sessão sintética', ttlDays: 30, firstFile: 'SYN_0001.jpg', lastFile: 'SYN_0004.jpg' });
await call('POST', `/api/admin/sessions/${s.data.id}/photos`, cookie, { photoIds: photoIds.slice(0, 4) });
await call('POST', '/api/admin/photos/state', cookie, { photoIds, state: 'reviewed' });
await call('POST', '/api/admin/photos/state', cookie, { photoIds: photoIds.slice(0, 4), state: 'published' });

await mkdir('var', { recursive: true });
const out = `staff=${STAFF}\nevent=${slug}\ncode=${s.data.code}\nredeemUrl=${s.data.redeemUrl}\n`;
await writeFile('var/dev-seed.txt', out, { mode: 0o600 });
console.log(`[seed-dev] ${out.trim().replace(/\n/g, ' · ')}`);
await db.close();
