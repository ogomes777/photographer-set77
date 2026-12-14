import type { Context, MiddlewareHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { z } from 'zod';
import type { Config } from './config.ts';
import type { Db } from './db/pool.ts';
import type { Storage } from './storage.ts';
import type { Mailer } from './mailer.ts';
import type { PaymentProvider } from './payments/provider.ts';
import { keyedHash } from './crypto.ts';

export interface SessionUser { id: string; email: string; isStaff: boolean; sessionId: string }

export interface Deps {
  config: Config;
  db: Db;
  storage: Storage;
  mailer: Mailer;
  payments: PaymentProvider | null;
  clientIp: (c: Context) => string;
  now?: () => number;
}

export type Env = { Variables: { deps: Deps; user: SessionUser | null } };

export class ApiError extends HTTPException {
  code: string;
  constructor(status: 400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 502 | 503, code: string, message: string) {
    super(status, { message });
    this.code = code;
  }
}

export const deps = (c: Context<Env>) => c.get('deps');

export function requireUser(c: Context<Env>): SessionUser {
  const u = c.get('user');
  if (!u) throw new ApiError(401, 'auth_required', 'Entre na sua conta para continuar.');
  return u;
}

export function requireStaff(c: Context<Env>): SessionUser {
  const u = requireUser(c);
  if (!u.isStaff) throw new ApiError(403, 'forbidden', 'Acesso restrito à equipe.');
  return u;
}

export async function body<T extends z.ZodType>(c: Context<Env>, schema: T): Promise<z.infer<T>> {
  let raw: unknown;
  if (!(c.req.header('content-type') ?? '').startsWith('application/json')) {
    throw new ApiError(422, 'invalid_body', 'Envie JSON.');
  }
  try { raw = await c.req.json(); } catch { throw new ApiError(422, 'invalid_body', 'JSON inválido.'); }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ApiError(422, 'invalid_body', 'Dados inválidos.');
  return parsed.data;
}

export function allowedOrigins(cfg: Config): string[] {
  const list = [new URL(cfg.PUBLIC_ORIGIN).origin];
  if (!cfg.isProd) list.push('http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173');
  return [...new Set(list)];
}

/** CSRF defence for cookie-authenticated state changes: the Origin must be ours. */
export const originGuard: MiddlewareHandler<Env> = async (c, next) => {
  const m = c.req.method;
  if (m !== 'GET' && m !== 'HEAD' && m !== 'OPTIONS' && !c.req.path.startsWith('/api/webhooks/')) {
    const origin = c.req.header('origin');
    if (!origin || !allowedOrigins(deps(c).config).includes(origin)) {
      throw new ApiError(403, 'bad_origin', 'Origem da requisição não permitida.');
    }
  }
  await next();
};

export const securityHeaders: MiddlewareHandler<Env> = async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Cross-Origin-Resource-Policy', 'same-origin');
  if (!c.res.headers.has('Referrer-Policy')) c.header('Referrer-Policy', 'same-origin');
  if (!c.res.headers.has('Cache-Control')) c.header('Cache-Control', 'no-store');
};

/** Fixed-window counter in Postgres. Keys are HMAC'd so no raw IP/email is stored. */
export async function rateLimit(c: Context<Env>, scope: string, key: string, max: number, windowSec: number) {
  const { db, config } = deps(c);
  const bucket = `${scope}:${keyedHash(config.APP_SECRET, 'rl', key).subarray(0, 16).toString('hex')}`;
  const hits = await db.tx('ps_auth', null, async (q) => {
    const r = await q.query<{ hits: number }>(
      `INSERT INTO ps.rate_limits (bucket, window_start, hits)
       VALUES ($1, to_timestamp(floor(extract(epoch FROM now()) / $2) * $2), 1)
       ON CONFLICT (bucket, window_start) DO UPDATE SET hits = ps.rate_limits.hits + 1
       RETURNING hits`, [bucket, windowSec]);
    return r.rows[0]?.hits ?? 0;
  });
  if (hits > max) throw new ApiError(429, 'rate_limited', 'Muitas tentativas. Aguarde alguns minutos.');
}

export async function audit(
  q: { query: (sql: string, params: unknown[]) => Promise<unknown> },
  actorId: string | null, action: string, subjectType: string | null, subjectId: string | null, meta: Record<string, unknown> = {},
) {
  await q.query(
    'INSERT INTO ps.audit_events (actor_id, action, subject_type, subject_id, meta) VALUES ($1, $2, $3, $4, $5)',
    [actorId, action, subjectType, subjectId, JSON.stringify(meta)],
  );
}
