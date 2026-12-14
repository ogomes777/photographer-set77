import { Hono } from 'hono';
import { isUuid } from '../db/pool.ts';
import { audit, deps, type Env } from '../http.ts';
import { matchesPayment, nextOrderState } from '../commerce/policy.ts';
import type { PaymentProvider, ProviderPayment } from './provider.ts';
import type { Db } from '../db/pool.ts';

export const webhookRoutes = new Hono<Env>();

export type ReconcileResult = 'duplicate' | 'unknown_order' | 'paid' | 'mismatch' | 'failed' | 'cancelled'
  | 'refunded' | 'charged_back' | 'no_change';

/** Applies a provider-confirmed payment to its order, idempotently, in one transaction. */
export async function reconcile(db: Db, provider: PaymentProvider['name'], p: ProviderPayment): Promise<ReconcileResult> {
  return db.tx('ps_system', null, async (q) => {
    const receipt = await q.query(
      `INSERT INTO ps.webhook_receipts (provider, event_key, result) VALUES ($1, $2, 'processing')
       ON CONFLICT (provider, event_key) DO NOTHING RETURNING id`, [provider, `${p.id}:${p.status}`]);
    if (!receipt.rowCount) return 'duplicate';
    const orderId = p.externalReference && isUuid(p.externalReference) ? p.externalReference : null;
    const order = orderId ? (await q.query<{ id: string; user_id: string; state: string; currency: string; total_cents: number; items_sum: number }>(
      `SELECT o.id, o.user_id, o.state, o.currency, o.total_cents,
              (SELECT coalesce(sum(price_snapshot_cents), 0)::int FROM ps.order_items WHERE order_id = o.id) AS items_sum
         FROM ps.orders o WHERE o.id = $1 FOR UPDATE`, [orderId])).rows[0] : undefined;
    await q.query(
      `INSERT INTO ps.payments (provider, provider_payment_id, order_id, status, amount_cents, currency)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (provider, provider_payment_id) DO UPDATE SET status = EXCLUDED.status, amount_cents = EXCLUDED.amount_cents,
         currency = EXCLUDED.currency, order_id = coalesce(ps.payments.order_id, EXCLUDED.order_id)`,
      [provider, p.id, order?.id ?? null, p.status.slice(0, 40), p.amountCents, p.currency.slice(0, 3)]);
    let result: ReconcileResult;
    if (!order) {
      result = 'unknown_order';
    } else {
      const matches = matchesPayment(
        { id: order.id, state: order.state, currency: order.currency, totalCents: order.total_cents, itemsSumCents: order.items_sum },
        { status: p.status, externalReference: p.externalReference, currency: p.currency, amountCents: p.amountCents });
      // Reversals must match the original amount too.
      const reversalOk = p.amountCents === order.total_cents && p.currency === order.currency;
      let next = nextOrderState(order.state, p.status, matches);
      if ((next === 'refunded' || next === 'charged_back') && !reversalOk) next = null;
      if (p.status === 'approved' && !matches && order.state !== 'paid') {
        result = 'mismatch';
      } else if (!next) {
        result = 'no_change';
      } else {
        await q.query(`UPDATE ps.orders SET state = $2, paid_at = CASE WHEN $2 = 'paid' THEN now() ELSE paid_at END WHERE id = $1`,
          [order.id, next]);
        if (next === 'paid') {
          await q.query(
            `INSERT INTO ps.entitlements (user_id, photo_id, order_id)
             SELECT $2, i.photo_id, i.order_id FROM ps.order_items i WHERE i.order_id = $1
             ON CONFLICT (user_id, photo_id) DO NOTHING`, [order.id, order.user_id]);
        } else if (next === 'refunded' || next === 'charged_back') {
          await q.query(`UPDATE ps.entitlements SET revoked_at = now(), revoke_reason = $2 WHERE order_id = $1 AND revoked_at IS NULL`,
            [order.id, next]);
        }
        result = next as ReconcileResult;
      }
    }
    await q.query(`UPDATE ps.webhook_receipts SET result = $3 WHERE provider = $1 AND event_key = $2`, [provider, `${p.id}:${p.status}`, result]);
    await audit(q, null, 'payment.reconciled', 'order', order?.id ?? null, { provider, status: p.status, result });
    return result;
  });
}

webhookRoutes.post('/webhooks/:provider', async (c) => {
  const { payments, db } = deps(c);
  const name = c.req.param('provider');
  if (!payments || payments.name !== name) return c.json({ error: 'not_found' }, 404);
  const rawBody = await c.req.text();
  if (rawBody.length > 65536) return c.json({ error: 'too_large' }, 413);
  const headers = Object.fromEntries([...c.req.raw.headers.entries()].map(([k, v]) => [k.toLowerCase(), v]));
  const paymentId = payments.verifyWebhook({ headers, query: c.req.query(), rawBody });
  if (!paymentId) {
    await db.tx('ps_system', null, (q) => audit(q, null, 'payment.webhook_rejected', null, null, { provider: name }));
    return c.json({ error: 'invalid_signature' }, 401);
  }
  // Never trust the notification body: look the payment up server-to-server.
  let payment: ProviderPayment | null;
  try {
    payment = await payments.fetchPayment(paymentId);
  } catch {
    return c.json({ error: 'lookup_failed' }, 502); // provider retries later
  }
  if (!payment) return c.json({ ok: true, result: 'unknown_payment' });
  const result = await reconcile(db, payments.name, payment);
  return c.json({ ok: true, result });
});
