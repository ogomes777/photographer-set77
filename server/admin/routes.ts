import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { randomUUID } from 'node:crypto';
import QRCode from 'qrcode';
import { z } from 'zod';
import { formatRedeemCode, keyedHash, redeemCode } from '../crypto.ts';
import { isUuid, type Tx } from '../db/pool.ts';
import { ApiError, audit, body, deps, requireStaff, type Env } from '../http.ts';
import { MAX_UPLOAD_BYTES, MediaError, processUpload } from '../media/process.ts';

export const adminRoutes = new Hono<Env>();
adminRoutes.use('*', async (c, next) => { requireStaff(c); await next(); });

const uuidParam = (v: string | undefined) => {
  if (!isUuid(v)) throw new ApiError(404, 'not_found', 'Não encontrado.');
  return v;
};
const staffTx = <T>(c: Parameters<typeof deps>[0], fn: (q: Tx, uid: string) => Promise<T>) => {
  const u = requireStaff(c);
  return deps(c).db.tx('ps_staff', u.id, (q) => fn(q, u.id));
};

const EventInput = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80),
  name: z.string().trim().min(1).max(120),
  startsOn: z.string().date().nullish(),
  endsOn: z.string().date().nullish(),
  city: z.string().trim().max(80).nullish(),
  visibility: z.enum(['public', 'unlisted', 'hidden']).default('hidden'),
});

adminRoutes.get('/events', async (c) => {
  const rows = await staffTx(c, async (q) => (await q.query(
    `SELECT e.id, e.slug, e.name, e.starts_on AS "startsOn", e.city, e.visibility,
            (SELECT count(*)::int FROM ps.photos p WHERE p.event_id = e.id) AS photos,
            (SELECT count(*)::int FROM ps.photos p WHERE p.event_id = e.id AND p.state = 'published') AS published,
            (SELECT count(*)::int FROM ps.capture_sessions s WHERE s.event_id = e.id) AS sessions,
            (SELECT cents FROM ps.prices pr WHERE pr.event_id = e.id AND pr.active AND pr.kind = 'single') AS "priceCents"
       FROM ps.events e ORDER BY e.created_at DESC LIMIT 200`)).rows);
  return c.json({ events: rows });
});

adminRoutes.post('/events', async (c) => {
  const input = await body(c, EventInput);
  const row = await staffTx(c, async (q, uid) => {
    const dup = await q.query('SELECT 1 FROM ps.events WHERE slug = $1', [input.slug]);
    if (dup.rowCount) throw new ApiError(409, 'slug_taken', 'Já existe um evento com esse endereço.');
    const r = await q.query<{ id: string }>(
      `INSERT INTO ps.events (slug, name, starts_on, ends_on, city, visibility, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, ps.uid()) RETURNING id`,
      [input.slug, input.name, input.startsOn ?? null, input.endsOn ?? null, input.city ?? null, input.visibility]);
    await audit(q, uid, 'event.created', 'event', r.rows[0]!.id);
    return r.rows[0]!;
  });
  return c.json(row, 201);
});

adminRoutes.patch('/events/:id', async (c) => {
  const id = uuidParam(c.req.param('id'));
  const input = await body(c, EventInput.partial().omit({ slug: true }));
  await staffTx(c, async (q, uid) => {
    const r = await q.query(
      `UPDATE ps.events SET name = coalesce($2, name), city = coalesce($3, city), visibility = coalesce($4, visibility),
              starts_on = coalesce($5, starts_on), ends_on = coalesce($6, ends_on) WHERE id = $1`,
      [id, input.name ?? null, input.city ?? null, input.visibility ?? null, input.startsOn ?? null, input.endsOn ?? null]);
    if (!r.rowCount) throw new ApiError(404, 'not_found', 'Evento não encontrado.');
    await audit(q, uid, 'event.updated', 'event', id);
  });
  return c.json({ ok: true });
});

adminRoutes.get('/events/:id', async (c) => {
  const id = uuidParam(c.req.param('id'));
  const data = await staffTx(c, async (q) => {
    const ev = (await q.query(
      `SELECT id, slug, name, starts_on AS "startsOn", ends_on AS "endsOn", city, visibility,
              (SELECT cents FROM ps.prices pr WHERE pr.event_id = e.id AND pr.active AND pr.kind = 'single') AS "priceCents"
         FROM ps.events e WHERE id = $1`, [id])).rows[0];
    if (!ev) throw new ApiError(404, 'not_found', 'Evento não encontrado.');
    const sessions = (await q.query(
      `SELECT s.id, s.label, s.state, s.expires_at AS "expiresAt", s.created_at AS "createdAt",
              s.first_file AS "firstFile", s.last_file AS "lastFile", (s.redeemed_by IS NOT NULL) AS redeemed,
              coalesce((SELECT json_agg(sp.photo_id) FROM ps.session_photos sp WHERE sp.session_id = s.id), '[]') AS "photoIds"
         FROM ps.capture_sessions s WHERE s.event_id = $1 ORDER BY s.created_at`, [id])).rows;
    const photos = (await q.query(
      `SELECT p.id, p.state, p.width, p.height, p.taken_at AS "takenAt", p.created_at AS "createdAt", o.original_name AS "originalName"
         FROM ps.photos p JOIN ps.photo_originals o ON o.photo_id = p.id
        WHERE p.event_id = $1 ORDER BY o.original_name NULLS LAST, p.created_at`, [id])).rows;
    return { event: ev, sessions, photos };
  });
  return c.json(data);
});

adminRoutes.put('/events/:id/price', async (c) => {
  const id = uuidParam(c.req.param('id'));
  const { cents } = await body(c, z.object({ cents: z.number().int().min(1).max(10_000_000) }));
  await staffTx(c, async (q, uid) => {
    await q.query(`UPDATE ps.prices SET active = false WHERE event_id = $1 AND kind = 'single' AND active`, [id]);
    await q.query(`INSERT INTO ps.prices (event_id, kind, cents, created_by) VALUES ($1, 'single', $2, ps.uid())`, [id, cents]);
    await audit(q, uid, 'price.set', 'event', id, { cents });
  });
  return c.json({ ok: true });
});

// Issues an individual capture session. The plain code is returned ONCE and never stored.
adminRoutes.post('/events/:id/sessions', async (c) => {
  const id = uuidParam(c.req.param('id'));
  const input = await body(c, z.object({
    label: z.string().trim().max(80).optional(),
    ttlDays: z.number().int().min(1).max(365).default(30),
    firstFile: z.string().trim().max(200).optional(),
    lastFile: z.string().trim().max(200).optional(),
  }));
  const { config } = deps(c);
  const code = redeemCode();
  const sid = await staffTx(c, async (q, uid) => {
    const r = await q.query<{ id: string }>(
      `INSERT INTO ps.capture_sessions (event_id, label, token_hash, expires_at, first_file, last_file, created_by)
       VALUES ($1, $2, $3, now() + make_interval(days => $4), $5, $6, ps.uid()) RETURNING id`,
      [id, input.label ?? null, keyedHash(config.APP_SECRET, 'redeem', code), input.ttlDays, input.firstFile ?? null, input.lastFile ?? null]);
    await audit(q, uid, 'session.issued', 'capture_session', r.rows[0]!.id);
    return r.rows[0]!.id;
  });
  // Fragment (#) keeps the code out of server logs, Referer headers and analytics.
  const redeemUrl = `${new URL(config.PUBLIC_ORIGIN).origin}/resgatar#c=${code}`;
  const qrSvg = await QRCode.toString(redeemUrl, { type: 'svg', errorCorrectionLevel: 'M', margin: 2 });
  return c.json({ id: sid, code: formatRedeemCode(code), redeemUrl, qrSvg }, 201);
});

adminRoutes.post('/sessions/:id/revoke', async (c) => {
  const id = uuidParam(c.req.param('id'));
  await staffTx(c, async (q, uid) => {
    const r = await q.query(`UPDATE ps.capture_sessions SET state = 'revoked', revoked_at = now() WHERE id = $1 AND state <> 'revoked'`, [id]);
    if (!r.rowCount) throw new ApiError(404, 'not_found', 'Sessão não encontrada ou já revogada.');
    await q.query(`UPDATE ps.grants SET revoked_at = now(), revoke_reason = 'session_revoked' WHERE session_id = $1 AND revoked_at IS NULL`, [id]);
    await audit(q, uid, 'session.revoked', 'capture_session', id);
  });
  return c.json({ ok: true });
});

// Operator association = human review. Cross-event links are impossible (composite FKs).
adminRoutes.post('/sessions/:id/photos', async (c) => {
  const id = uuidParam(c.req.param('id'));
  const { photoIds } = await body(c, z.object({ photoIds: z.array(z.string().uuid()).min(1).max(500) }));
  const n = await staffTx(c, async (q, uid) => {
    const s = (await q.query<{ event_id: string; redeemed_by: string | null; state: string }>(
      'SELECT event_id, redeemed_by, state FROM ps.capture_sessions WHERE id = $1', [id])).rows[0];
    if (!s) throw new ApiError(404, 'not_found', 'Sessão não encontrada.');
    if (s.state === 'revoked') throw new ApiError(409, 'session_revoked', 'Sessão revogada.');
    const ok = await q.query('SELECT count(*)::int AS n FROM ps.photos WHERE id = ANY($1::uuid[]) AND event_id = $2', [photoIds, s.event_id]);
    if (ok.rows[0]?.n !== new Set(photoIds).size) throw new ApiError(422, 'cross_event', 'Fotos de outro evento não podem ser associadas.');
    const ins = await q.query(
      `INSERT INTO ps.session_photos (session_id, photo_id, event_id, reviewed_by, reviewed_at)
       SELECT $1, unnest($2::uuid[]), $3, ps.uid(), now()
       ON CONFLICT (session_id, photo_id) DO UPDATE SET reviewed_by = EXCLUDED.reviewed_by, reviewed_at = EXCLUDED.reviewed_at`,
      [id, photoIds, s.event_id]);
    if (s.redeemed_by) {
      await q.query(
        `INSERT INTO ps.grants (user_id, photo_id, session_id) SELECT $1, unnest($2::uuid[]), $3
         ON CONFLICT (user_id, photo_id) DO NOTHING`, [s.redeemed_by, photoIds, id]);
    }
    await audit(q, uid, 'session.photos_linked', 'capture_session', id, { count: photoIds.length });
    return ins.rowCount ?? 0;
  });
  return c.json({ ok: true, linked: n });
});

adminRoutes.delete('/sessions/:id/photos/:photoId', async (c) => {
  const id = uuidParam(c.req.param('id'));
  const photoId = uuidParam(c.req.param('photoId'));
  await staffTx(c, async (q, uid) => {
    await q.query(`UPDATE ps.grants SET revoked_at = now(), revoke_reason = 'operator' WHERE session_id = $1 AND photo_id = $2 AND revoked_at IS NULL`, [id, photoId]);
    const r = await q.query('UPDATE ps.session_photos SET reviewed_by = NULL, reviewed_at = NULL WHERE session_id = $1 AND photo_id = $2', [id, photoId]);
    if (!r.rowCount) throw new ApiError(404, 'not_found', 'Associação não encontrada.');
    await audit(q, uid, 'session.photo_unlinked', 'capture_session', id, { photoId });
  });
  return c.json({ ok: true });
});

adminRoutes.post('/photos/state', async (c) => {
  const { photoIds, state } = await body(c, z.object({
    photoIds: z.array(z.string().uuid()).min(1).max(500), state: z.enum(['uploaded', 'reviewed', 'published', 'withdrawn']),
  }));
  const n = await staffTx(c, async (q, uid) => {
    let r;
    try {
      r = await q.query('UPDATE ps.photos SET state = $2 WHERE id = ANY($1::uuid[]) AND state <> $2', [photoIds, state]);
    } catch (err) {
      if (/invalid photo transition/.test((err as Error).message)) throw new ApiError(409, 'invalid_transition', 'Transição de estado inválida para alguma foto.');
      throw err;
    }
    await audit(q, uid, `photo.${state}`, null, null, { count: r.rowCount });
    return r.rowCount ?? 0;
  });
  return c.json({ ok: true, updated: n });
});

adminRoutes.get('/photos/:id/preview', async (c) => {
  const id = uuidParam(c.req.param('id'));
  const key = await staffTx(c, async (q) =>
    (await q.query<{ preview_key: string }>('SELECT preview_key FROM ps.photos WHERE id = $1', [id])).rows[0]?.preview_key);
  if (!key) throw new ApiError(404, 'not_found', 'Foto não encontrada.');
  const { body: stream, size } = await deps(c).storage.stream(key);
  return c.body(stream, 200, { 'Content-Type': 'image/jpeg', 'Content-Length': String(size), 'Cache-Control': 'private, no-store' });
});

adminRoutes.post('/events/:id/photos', bodyLimit({
  maxSize: 12 * MAX_UPLOAD_BYTES,
  onError: () => { throw new ApiError(413, 'too_large', 'Lote muito grande. Envie até 12 arquivos de 40 MB por vez.'); },
}), async (c) => {
  const id = uuidParam(c.req.param('id'));
  const { storage } = deps(c);
  const form = await c.req.parseBody({ all: true });
  const raw = form.files;
  const files = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter((f): f is File => f instanceof File);
  if (!files.length || files.length > 12) throw new ApiError(422, 'invalid_body', 'Envie de 1 a 12 arquivos no campo "files".');
  const exists = await staffTx(c, async (q) => (await q.query('SELECT 1 FROM ps.events WHERE id = $1', [id])).rowCount);
  if (!exists) throw new ApiError(404, 'not_found', 'Evento não encontrado.');
  const results: { name: string; status: 'created' | 'duplicate' | 'rejected'; id?: string; reason?: string }[] = [];
  for (const file of files) {
    const name = file.name.replace(/[^\w.\- ]+/g, '_').slice(0, 200);
    if (file.size > MAX_UPLOAD_BYTES) { results.push({ name, status: 'rejected', reason: 'maior que 40 MB' }); continue; }
    let p;
    try {
      p = await processUpload(Buffer.from(await file.arrayBuffer()));
    } catch (err) {
      results.push({ name, status: 'rejected', reason: err instanceof MediaError ? err.message : 'falha ao processar' });
      continue;
    }
    const dup = await staffTx(c, async (q) =>
      (await q.query<{ photo_id: string }>('SELECT photo_id FROM ps.photo_originals WHERE event_id = $1 AND sha256 = $2', [id, p.sha256])).rows[0]);
    if (dup) { results.push({ name, status: 'duplicate', id: dup.photo_id }); continue; }
    const photoId = randomUUID();
    const keys = {
      original: `originals/${randomUUID()}.${p.ext}`,
      preview: `previews/${randomUUID()}.jpg`,
      delivery: `delivery/${randomUUID()}.${p.deliveryMime === 'image/png' ? 'png' : 'jpg'}`,
    };
    await storage.put(keys.original, Buffer.from(await file.arrayBuffer()));
    await storage.put(keys.preview, p.preview);
    await storage.put(keys.delivery, p.delivery);
    await staffTx(c, async (q, uid) => {
      await q.query(
        `INSERT INTO ps.photos (id, event_id, preview_key, width, height, taken_at) VALUES ($1, $2, $3, $4, $5, $6)`,
        [photoId, id, keys.preview, p.width, p.height, p.takenAt]);
      await q.query(
        `INSERT INTO ps.photo_originals (photo_id, event_id, original_key, original_name, sha256, bytes, mime, delivery_key, delivery_mime, delivery_bytes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [photoId, id, keys.original, name, p.sha256, file.size, p.mime, keys.delivery, p.deliveryMime, p.delivery.length]);
      await audit(q, uid, 'photo.uploaded', 'photo', photoId);
    });
    results.push({ name, status: 'created', id: photoId });
  }
  return c.json({ results }, 201);
});

adminRoutes.get('/orders', async (c) => {
  const rows = await staffTx(c, async (q) => (await q.query(
    `SELECT o.id, o.state, o.total_cents AS "totalCents", o.provider, o.created_at AS "createdAt", o.paid_at AS "paidAt",
            (SELECT count(*)::int FROM ps.order_items i WHERE i.order_id = o.id) AS items
       FROM ps.orders o ORDER BY o.created_at DESC LIMIT 200`)).rows);
  return c.json({ orders: rows });
});

adminRoutes.get('/quotes', async (c) => {
  const rows = await staffTx(c, async (q) => (await q.query(
    `SELECT id, name, contact, kind, wanted_on AS "wantedOn", city, message, state, created_at AS "createdAt"
       FROM ps.quotes ORDER BY created_at DESC LIMIT 200`)).rows);
  return c.json({ quotes: rows });
});
