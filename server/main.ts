import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import { resolve } from 'node:path';
import { loadConfig } from './config.ts';
import { createApp } from './app.ts';
import { createDb } from './db/pool.ts';
import { createLocalStorage } from './storage.ts';
import { createDevMailer, createDisabledMailer } from './mailer.ts';
import { createDevProvider } from './payments/dev.ts';
import { createMercadoPagoProvider } from './payments/mercadopago.ts';

const config = loadConfig();
const db = createDb(config.DATABASE_URL);
const payments =
  config.PAYMENTS_PROVIDER === 'dev' ? createDevProvider(config.APP_SECRET)
  : config.PAYMENTS_PROVIDER === 'mercadopago'
    ? createMercadoPagoProvider({ accessToken: config.MP_ACCESS_TOKEN!, webhookSecret: config.MP_WEBHOOK_SECRET!, publicOrigin: config.PUBLIC_ORIGIN })
    : null;

const app = createApp({
  config,
  db,
  storage: createLocalStorage(resolve(config.STORAGE_DIR)),
  mailer: config.MAIL_TRANSPORT === 'dev-file' ? createDevMailer(resolve('var/dev-mail.log')) : createDisabledMailer(),
  payments,
  clientIp: (c) => {
    if (config.TRUST_PROXY === 'yes') {
      const xff = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();
      if (xff) return xff;
    }
    try { return getConnInfo(c).remote.address ?? 'unknown'; } catch { return 'unknown'; }
  },
});

const server = serve({ fetch: app.fetch, port: config.PORT, hostname: '127.0.0.1' }, (info) => {
  console.log(`[api] ${config.APP_ENV} listening on http://127.0.0.1:${info.port} · payments=${payments?.name ?? 'disabled'}`);
});
const stop = () => { server.close(); void db.close(); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
