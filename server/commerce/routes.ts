import { Hono } from 'hono';
import { z } from 'zod';
import type { Tx } from '../db/pool.ts';
import { isUuid } from '../db/pool.ts';
import { ApiError, audit, body, deps, rateLimit, requireUser, type Env } from '../http.ts';
import { PolicyError, quote } from './policy.ts';

export const commerceRoutes = new Hono<Env>();

const Cart = z.object({ photoIds: z.array(z.string().uuid()).min(1).max(100) });

/** Prices and permissions come only from the database (RLS: granted + published photos). */
async function trustedQuote(q: Tx, photoIds: string[]) {
  const r = await q.query<{ id: string; cents: number }>(
    `SELECT p.id, pr.cents FROM ps.photos p
       JOIN ps.prices pr ON pr.event_id = p.event_id AND pr.kind = 'single' AND pr.active
      WHERE p.id = ANY($1::uuid[])
        AND NOT EXISTS (SELECT 1 FROM ps.entitlements en WHERE en.photo_id = p.id AND en.user_id = ps.uid() AND en.revoked_at IS NULL)`,
    [photoIds]);
  const prices = new Map(r.rows.map((row) => [row.id, row.cents]));
  try {
    return { ...quote(photoIds, prices, new Set(prices.keys())), prices };
  } catch (err) {
    if (err instanceof PolicyError) throw new ApiError(400, 'invalid_cart', 'Seleção inválida ou indisponível para compra.');
    throw err;
  }
}

commerceRoutes.post('/cart/quote', async (c) => {
  const u = requireUser(c);
  const { photoIds } = await body(c, Cart);
  const { db } = deps(c);
  const q = await db.tx('ps_client', u.id, (t) => trustedQuote(t, photoIds));
  return c.json({ photoIds: q.ids, totalCents: q.totalCents, currency: q.currency });
});

commerceRoutes.post('/orders', async (c) => {
  const u = requireUser(c);
  const { photoIds, idempotencyKey } = await body(c, Cart.extend({ idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{16,80}$/) }));
  const { db, payments } = deps(c);
  if (!payments) throw new ApiError(503, 'checkout_unavailable', 'Checkout indisponível no momento. Fale com a equipe pelo formulário de contato.');
  await rateLimit(c, 'orders', u.id, 20, 3600);
  const order = await db.tx('ps_client', u.id, async (q) => {
    const prior = await q.query<{ id: string; state: string; total_cents: number; checkout_url: string | null }>(
      'SELECT id, state, total_cents, checkout_url FROM ps.orders WHERE user_id = ps.uid() AND idempotency_key = $1', [idempotencyKey]);
    if (prior.rows[0]) return { ...prior.rows[0], created: false, items: [] as { photoId: string; cents: number }[] };
    const qt = await trustedQuote(q, photoIds);
    const ins = await q.query<{ id: string }>(
      `INSERT INTO ps.orders (user_id, total_cents, idempotency_key, provider) VALUES (ps.uid(), $1, $2, $3) RETURNING id`,
      [qt.totalCents, idempotencyKey, payments.name]);
    const id = ins.rows[0]!.id;
    const items = qt.ids.map((photoId) => ({ photoId, cents: qt.prices.get(photoId)! }));
    for (const it of items) {
      await q.query('INSERT INTO ps.order_items (order_id, photo_id, price_snapshot_cents) VALUES ($1, $2, $3)', [id, it.photoId, it.cents]);
    }
    await audit(q, u.id, 'order.created', 'order', id, { items: items.length, total: qt.totalCents });
    return { id, state: 'pending', total_cents: qt.totalCents, checkout_url: null as string | null, created: true, items };
  });
  if (order.state !== 'pending') return c.json({ orderId: order.id, state: order.state, checkoutUrl: null });
  if (order.checkout_url) return c.json({ orderId: order.id, state: order.state, checkoutUrl: order.checkout_url });

  let items = order.items;
  if (!items.length) {
    items = await db.tx('ps_client', u.id, async (q) => (await q.query<{ photoId: string; cents: number }>(
      'SELECT photo_id AS "photoId", price_snapshot_cents AS cents FROM ps.order_items WHERE order_id = $1', [order.id])).rows);
  }
  let checkout;
  try {
    checkout = await payments.createCheckout({ orderId: order.id, totalCents: order.total_cents, items });
  } catch {
    throw new ApiError(502, 'checkout_failed', 'Não foi possível abrir o checkout. Tente novamente em instantes.');
  }
  await db.tx('ps_client', u.id, (q) => q.query(
    'UPDATE ps.orders SET provider_ref = $2, checkout_url = $3 WHERE id = $1', [order.id, checkout.providerRef, checkout.checkoutUrl]));
  return c.json({ orderId: order.id, state: 'pending', checkoutUrl: checkout.checkoutUrl }, order.created ? 201 : 200);
});

const orderView = `SELECT o.id, o.state, o.total_cents AS "totalCents", o.currency, o.created_at AS "createdAt", o.paid_at AS "paidAt",
    o.checkout_url AS "checkoutUrl",
    coalesce((SELECT json_agg(json_build_object('photoId', i.photo_id, 'cents', i.price_snapshot_cents) ORDER BY i.photo_id)
                FROM ps.order_items i WHERE i.order_id = o.id), '[]') AS items
  FROM ps.orders o`;

commerceRoutes.get('/orders/:id', async (c) => {
  const u = requireUser(c);
  const id = c.req.param('id');
  if (!isUuid(id)) throw new ApiError(404, 'not_found', 'Pedido não encontrado.');
  const { db } = deps(c);
  const row = await db.tx('ps_client', u.id, async (q) => (await q.query(`${orderView} WHERE o.id = $1`, [id])).rows[0]);
  if (!row) throw new ApiError(404, 'not_found', 'Pedido não encontrado.');
  return c.json({ order: row });
});

commerceRoutes.get('/my/orders', async (c) => {
  const u = requireUser(c);
  const { db } = deps(c);
  const rows = await db.tx('ps_client', u.id, async (q) => (await q.query(`${orderView} ORDER BY o.created_at DESC LIMIT 50`)).rows);
  return c.json({ orders: rows });
});
