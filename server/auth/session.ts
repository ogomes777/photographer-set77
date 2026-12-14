import type { Context, MiddlewareHandler } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { keyedHash, randomToken } from '../crypto.ts';
import { deps, type Env, type SessionUser } from '../http.ts';
import type { Tx } from '../db/pool.ts';

const TTL_DAYS = 14;
export const cookieName = (secure: boolean) => (secure ? '__Host-ps_sid' : 'ps_sid');

export async function createSession(c: Context<Env>, q: Tx, userId: string, method: 'otp' | 'passkey') {
  const { config } = deps(c);
  const token = randomToken(32);
  await q.query(
    `INSERT INTO ps.auth_sessions (token_hash, user_id, method, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(days => $4))`,
    [keyedHash(config.APP_SECRET, 'session', token), userId, method, TTL_DAYS],
  );
  setCookie(c, cookieName(config.secureCookies), token, {
    httpOnly: true, secure: config.secureCookies, sameSite: 'Lax', path: '/', maxAge: TTL_DAYS * 86400,
  });
}

export const loadSession: MiddlewareHandler<Env> = async (c, next) => {
  const { config, db } = deps(c);
  const token = getCookie(c, cookieName(config.secureCookies));
  let user: SessionUser | null = null;
  if (token && token.length >= 40 && token.length <= 64) {
    const hash = keyedHash(config.APP_SECRET, 'session', token);
    user = await db.tx('ps_auth', null, async (q) => {
      const r = await q.query<{ sid: string; id: string; email: string; staff: boolean }>(
        `SELECT s.id AS sid, u.id, u.email, (sr.user_id IS NOT NULL) AS staff
           FROM ps.auth_sessions s JOIN ps.users u ON u.id = s.user_id
           LEFT JOIN ps.staff_roles sr ON sr.user_id = u.id
          WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > now()`, [hash]);
      const row = r.rows[0];
      return row ? { id: row.id, email: row.email, isStaff: row.staff, sessionId: row.sid } : null;
    });
  }
  c.set('user', user);
  await next();
};

export async function endSession(c: Context<Env>) {
  const { config, db } = deps(c);
  const u = c.get('user');
  if (u) {
    await db.tx('ps_auth', null, (q) =>
      q.query('UPDATE ps.auth_sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL', [u.sessionId]));
  }
  deleteCookie(c, cookieName(config.secureCookies), { path: '/', secure: config.secureCookies });
}
