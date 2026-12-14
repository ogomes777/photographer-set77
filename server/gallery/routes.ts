import { Hono } from 'hono';
import { z } from 'zod';
import { keyedHash, normalizeRedeemCode } from '../crypto.ts';
import { isUuid } from '../db/pool.ts';
import { ApiError, audit, body, deps, rateLimit, requireUser, type Env } from '../http.ts';

export const galleryRoutes = new Hono<Env>();

const GENERIC_REDEEM = 'Código inválido, expirado ou já utilizado. Confira o cartão ou fale com a equipe.';

galleryRoutes.get('/events', async (c) => {
  const { db } = deps(c);
  const rows = await db.tx('ps_client', null, async (q) => (await q.query(
    `SELECT slug, name, starts_on AS "startsOn", ends_on AS "endsOn", city
       FROM ps.events WHERE visibility = 'public' ORDER BY starts_on DESC NULLS LAST, name LIMIT 100`)).rows);
  c.header('Cache-Control', 'public, max-age=60');
  return c.json({ events: rows });
});

// Atomic, race-safe redemption: a single conditional UPDATE decides the winner.
galleryRoutes.post('/redeem', async (c) => {
  const u = requireUser(c);
  const { code: raw } = await body(c, z.object({ code: z.string().max(64) }));
  const { db, config, clientIp } = deps(c);
  await rateLimit(c, 'redeem-user', u.id, 10, 3600);
  await rateLimit(c, 'redeem-ip', clientIp(c), 30, 3600);
  const code = normalizeRedeemCode(raw);
  if (!code) throw new ApiError(400, 'invalid_code', GENERIC_REDEEM);
  const hash = keyedHash(config.APP_SECRET, 'redeem', code).toString('hex');
  const result = await db.tx('ps_client', u.id, async (q) => {
    const won = await q.query<{ id: string; event_id: string }>(
      `UPDATE ps.capture_sessions SET state = 'redeemed', redeemed_by = ps.uid(), redeemed_at = now()
        WHERE token_hash = ps.redeem_hash() AND state = 'issued' AND revoked_at IS NULL AND expires_at > now()
        RETURNING id, event_id`);
    let session = won.rows[0];
    let already = false;
    if (!session) {
      // Idempotent for the same account; indistinguishable failure for everyone else.
      const mine = await q.query<{ id: string; event_id: string }>(
        `SELECT id, event_id FROM ps.capture_sessions
          WHERE token_hash = ps.redeem_hash() AND redeemed_by = ps.uid() AND state = 'redeemed'`);
      session = mine.rows[0];
      already = true;
      if (!session) return null;
    }
    const linked = await q.query(
      `INSERT INTO ps.grants (user_id, photo_id, session_id)
       SELECT ps.uid(), sp.photo_id, sp.session_id FROM ps.session_photos sp
        WHERE sp.session_id = $1 AND sp.reviewed_at IS NOT NULL
       ON CONFLICT (user_id, photo_id) DO NOTHING`, [session.id]);
    const ev = await q.query<{ name: string }>('SELECT name FROM ps.events WHERE id = $1', [session.event_id]);
    if (!already) await audit(q, u.id, 'session.redeemed', 'capture_session', session.id);
    return { event: ev.rows[0]?.name ?? null, linked: linked.rowCount ?? 0, already };
  }, { 'ps.redeem_hash': hash });
  if (!result) {
    await db.tx('ps_client', u.id, (q) => audit(q, u.id, 'session.redeem_failed', null, null));
    throw new ApiError(400, 'invalid_code', GENERIC_REDEEM);
  }
  return c.json({ ok: true, ...result });
});

galleryRoutes.get('/my/photos', async (c) => {
  const u = requireUser(c);
  const { db } = deps(c);
  const rows = await db.tx('ps_client', u.id, async (q) => (await q.query<{
    id: string; eventName: string; eventSlug: string; width: number; height: number; takenAt: string | null;
    priceCents: number | null; entitled: boolean;
  }>(
    `SELECT p.id, e.name AS "eventName", e.slug AS "eventSlug", p.width, p.height, p.taken_at AS "takenAt",
            pr.cents AS "priceCents",
            EXISTS (SELECT 1 FROM ps.entitlements en JOIN ps.orders o ON o.id = en.order_id
                     WHERE en.photo_id = p.id AND en.user_id = ps.uid() AND en.revoked_at IS NULL AND o.state = 'paid') AS entitled
       FROM ps.photos p
       JOIN ps.events e ON e.id = p.event_id
       LEFT JOIN ps.prices pr ON pr.event_id = p.event_id AND pr.kind = 'single' AND pr.active
      ORDER BY e.name, p.taken_at NULLS LAST, p.id
      LIMIT 500`)).rows);
  return c.json({
    photos: rows.map((r) => ({ ...r, previewUrl: `/api/previews/${r.id}` })),
    currency: 'BRL',
  });
});

galleryRoutes.get('/previews/:id', async (c) => {
  const u = requireUser(c);
  const id = c.req.param('id');
  if (!isUuid(id)) throw new ApiError(404, 'not_found', 'Foto não encontrada.');
  const { db, storage } = deps(c);
  const key = await db.tx('ps_client', u.id, async (q) =>
    (await q.query<{ preview_key: string }>('SELECT preview_key FROM ps.photos WHERE id = $1', [id])).rows[0]?.preview_key);
  if (!key) throw new ApiError(404, 'not_found', 'Foto não encontrada.');
  const { body: stream, size } = await storage.stream(key);
  return c.body(stream, 200, {
    'Content-Type': 'image/jpeg', 'Content-Length': String(size), 'Cache-Control': 'private, no-store',
  });
});

galleryRoutes.post('/my/photos/:id/report', async (c) => {
  const u = requireUser(c);
  const id = c.req.param('id');
  if (!isUuid(id)) throw new ApiError(404, 'not_found', 'Foto não encontrada.');
  const { message } = await body(c, z.object({ message: z.string().trim().max(600).optional() }));
  const { db } = deps(c);
  const ok = await db.tx('ps_client', u.id, async (q) => {
    const r = await q.query(
      `UPDATE ps.grants SET revoked_at = now(), revoke_reason = 'reported_by_client'
        WHERE user_id = ps.uid() AND photo_id = $1 AND revoked_at IS NULL`, [id]);
    if (!r.rowCount) return false;
    await q.query(`INSERT INTO ps.privacy_requests (user_id, kind, message) VALUES (ps.uid(), 'wrong_photo', $1)`,
      [`photo ${id}${message ? `: ${message}` : ''}`]);
    await audit(q, u.id, 'grant.reported', 'photo', id);
    return true;
  });
  if (!ok) throw new ApiError(404, 'not_found', 'Foto não encontrada.');
  return c.json({ ok: true });
});

galleryRoutes.post('/privacy/requests', async (c) => {
  const u = requireUser(c);
  const { kind, message } = await body(c, z.object({
    kind: z.enum(['access', 'correction', 'deletion', 'other']), message: z.string().trim().max(1200).optional(),
  }));
  await rateLimit(c, 'privacy', u.id, 5, 86400);
  const { db } = deps(c);
  await db.tx('ps_client', u.id, async (q) => {
    await q.query('INSERT INTO ps.privacy_requests (user_id, kind, message) VALUES (ps.uid(), $1, $2)', [kind, message ?? null]);
    await audit(q, u.id, 'privacy.requested', null, null, { kind });
  });
  return c.json({ ok: true }, 201);
});
