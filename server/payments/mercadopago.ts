import { hmac, safeEqual } from '../crypto.ts';
import { toCents, type PaymentProvider } from './provider.ts';

/**
 * Mercado Pago Checkout Pro adapter — NOT ACTIVATED (requires credentials + written authorization).
 *
 * Checked against developers.mercadopago.com.br (pt) on 2026-12-14:
 *  - POST https://api.mercadopago.com/checkout/preferences — items{id,title,quantity,unit_price},
 *    external_reference (≤64, [A-Za-z0-9_-]), notification_url (https), back_urls (https), auto_return.
 *  - GET https://api.mercadopago.com/v1/payments/{id} — status, transaction_amount, currency_id,
 *    external_reference.
 *  - Webhook header `x-signature: ts=…,v1=…`, verified with the app's secret using `x-request-id`
 *    and the `data.id` query parameter (HMAC). The exact string-to-sign was NOT visible in the
 *    pages read; the manifest below follows the SDK convention and MUST be confirmed against the
 *    official SDK/test notification before enabling. See docs/LOGBOOK.md (blocker MP-SIG).
 */
export function createMercadoPagoProvider(opts: {
  accessToken: string;
  webhookSecret: string;
  publicOrigin: string;
  fetchImpl?: typeof fetch;
  maxSkewSeconds?: number;
}): PaymentProvider {
  const f = opts.fetchImpl ?? fetch;
  const api = 'https://api.mercadopago.com';
  const auth = { Authorization: `Bearer ${opts.accessToken}` };
  return {
    name: 'mercadopago',
    async createCheckout({ orderId, items }) {
      const res = await f(`${api}/checkout/preferences`, {
        method: 'POST',
        headers: { ...auth, 'Content-Type': 'application/json', 'X-Idempotency-Key': orderId },
        body: JSON.stringify({
          items: items.map((it, i) => ({
            id: it.photoId, title: `Fotografia digital ${i + 1}`, quantity: 1,
            unit_price: it.cents / 100, currency_id: 'BRL',
          })),
          external_reference: orderId,
          notification_url: `${opts.publicOrigin}/api/webhooks/mercadopago`,
          back_urls: {
            success: `${opts.publicOrigin}/pedido/${orderId}`,
            pending: `${opts.publicOrigin}/pedido/${orderId}`,
            failure: `${opts.publicOrigin}/pedido/${orderId}`,
          },
          auto_return: 'approved',
        }),
      });
      if (!res.ok) throw new Error(`preference failed: ${res.status}`);
      const json = (await res.json()) as { id?: string; init_point?: string };
      if (!json.id || !json.init_point?.startsWith('https://')) throw new Error('preference response incomplete');
      return { providerRef: json.id, checkoutUrl: json.init_point };
    },
    verifyWebhook({ headers, query }) {
      const sig = headers['x-signature'];
      const requestId = headers['x-request-id'];
      const dataId = query['data.id'];
      if (!sig || !requestId || !dataId || !/^[A-Za-z0-9]{1,40}$/.test(dataId)) return null;
      const parts = Object.fromEntries(sig.split(',').map((p) => p.trim().split('=', 2) as [string, string]));
      const ts = parts.ts;
      const v1 = parts.v1;
      if (!ts || !v1 || !/^\d{1,13}$/.test(ts) || !/^[0-9a-f]{64}$/.test(v1)) return null;
      const tsSec = ts.length > 10 ? Math.floor(Number(ts) / 1000) : Number(ts);
      if (Math.abs(Date.now() / 1000 - tsSec) > (opts.maxSkewSeconds ?? 600)) return null;
      const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`;
      return safeEqual(Buffer.from(v1, 'hex'), hmac(opts.webhookSecret, manifest)) ? dataId : null;
    },
    async fetchPayment(id) {
      const res = await f(`${api}/v1/payments/${encodeURIComponent(id)}`, { headers: auth });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`payment lookup failed: ${res.status}`);
      const p = (await res.json()) as { id?: number | string; status?: string; transaction_amount?: unknown; currency_id?: string; external_reference?: string | null };
      const cents = toCents(p.transaction_amount);
      if (p.id === undefined || !p.status || cents === null || !p.currency_id) return null;
      return { id: String(p.id), status: p.status.toLowerCase(), amountCents: cents, currency: p.currency_id, externalReference: p.external_reference ?? null };
    },
  };
}
