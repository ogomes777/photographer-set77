import { Hono } from 'hono';
import { z } from 'zod';
import { signToken, verifyToken } from './crypto.ts';
import { ApiError, audit, body, deps, rateLimit, requireUser, type Env } from './http.ts';

export const DOWNLOAD_TTL_SECONDS = 120;
export const deliveryRoutes = new Hono<Env>();

// RLS on ps.photo_originals is the authorization: the row is only visible with a live grant,
// a published photo and a live entitlement on a paid order owned by this account.
const LOOKUP = 'SELECT delivery_key, delivery_mime FROM ps.photo_originals WHERE photo_id = $1';

deliveryRoutes.post('/downloads', async (c) => {
  const u = requireUser(c);
  const { photoId } = await body(c, z.object({ photoId: z.string().uuid() }));
  const { db, config } = deps(c);
  await rateLimit(c, 'dl', u.id, 120, 3600);
  const ok = await db.tx('ps_client', u.id, async (q) => {
    const row = (await q.query(LOOKUP, [photoId])).rows[0];
    if (row) await audit(q, u.id, 'download.issued', 'photo', photoId);
    return Boolean(row);
  });
  if (!ok) throw new ApiError(403, 'not_entitled', 'Download disponível somente após a confirmação do pagamento.');
  const token = signToken(config.APP_SECRET, 'file', { uid: u.id, pid: photoId }, DOWNLOAD_TTL_SECONDS);
  return c.json({ url: `/api/files/${token}`, expiresIn: DOWNLOAD_TTL_SECONDS });
});

deliveryRoutes.get('/files/:token', async (c) => {
  const { db, config, storage } = deps(c);
  const claims = verifyToken(config.APP_SECRET, 'file', c.req.param('token'));
  const u = c.get('user');
  // The link is bound to the account that requested it and re-authorized on every fetch.
  if (!claims || !u || claims.uid !== u.id || typeof claims.pid !== 'string') {
    throw new ApiError(403, 'link_invalid', 'Link expirado ou inválido. Gere um novo download na sua galeria.');
  }
  const pid = claims.pid;
  const row = await db.tx('ps_client', u.id, async (q) => {
    const r = (await q.query<{ delivery_key: string; delivery_mime: string }>(LOOKUP, [pid])).rows[0];
    if (r) await audit(q, u.id, 'download.served', 'photo', pid);
    return r;
  });
  if (!row) throw new ApiError(403, 'not_entitled', 'Acesso a este arquivo não está mais disponível.');
  const { body: stream, size } = await storage.stream(row.delivery_key);
  const ext = row.delivery_mime === 'image/png' ? 'png' : 'jpg';
  return c.body(stream, 200, {
    'Content-Type': row.delivery_mime,
    'Content-Length': String(size),
    'Content-Disposition': `attachment; filename="photographer-set-${pid.slice(0, 8)}.${ext}"`,
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
  });
});
