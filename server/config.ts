import { z } from 'zod';

const Env = z.object({
  APP_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  DATABASE_URL: z.string().url(),
  /** HMAC key for session cookies, download tokens and redeem-token hashing. >= 32 bytes. */
  APP_SECRET: z.string().min(43),
  PUBLIC_ORIGIN: z.string().url().default('http://localhost:5173'),
  RP_ID: z.string().default('localhost'),
  RP_NAME: z.string().default('PHOTOGRAPHER SET'),
  STORAGE_DIR: z.string().default('var/storage'),
  PAYMENTS_PROVIDER: z.enum(['dev', 'mercadopago', 'disabled']).default('disabled'),
  MP_ACCESS_TOKEN: z.string().optional(),
  MP_WEBHOOK_SECRET: z.string().optional(),
  MAIL_TRANSPORT: z.enum(['dev-file', 'disabled']).default('dev-file'),
  TRUST_PROXY: z.enum(['yes', 'no']).default('no'),
});

export type Config = z.infer<typeof Env> & { isProd: boolean; secureCookies: boolean };

export function loadConfig(source: Record<string, string | undefined> = process.env): Config {
  const parsed = Env.safeParse(source);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`invalid server configuration: ${fields}`);
  }
  const cfg = parsed.data;
  const isProd = cfg.APP_ENV === 'production';
  if (isProd && cfg.PAYMENTS_PROVIDER === 'dev') throw new Error('dev payment simulator is forbidden in production');
  if (isProd && cfg.MAIL_TRANSPORT === 'dev-file') throw new Error('dev mailer is forbidden in production');
  if (cfg.PAYMENTS_PROVIDER === 'mercadopago' && (!cfg.MP_ACCESS_TOKEN || !cfg.MP_WEBHOOK_SECRET)) {
    throw new Error('mercadopago provider requires MP_ACCESS_TOKEN and MP_WEBHOOK_SECRET');
  }
  if (isProd && !cfg.PUBLIC_ORIGIN.startsWith('https://')) throw new Error('production origin must be https');
  return { ...cfg, isProd, secureCookies: cfg.PUBLIC_ORIGIN.startsWith('https://') };
}
