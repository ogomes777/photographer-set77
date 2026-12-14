import { randomBytes } from 'node:crypto';
import { hmac, safeEqual } from '../crypto.ts';
import type { PaymentProvider, ProviderPayment } from './provider.ts';

/** DEVELOPMENT payment simulator. Mirrors the real flow (checkout redirect → signed
 *  notification → server-side lookup) without moving money. Refused in production by config. */
export interface DevPaymentProvider extends PaymentProvider {
  name: 'dev';
  /** Simulates the customer finishing checkout; returns the signed notification to deliver. */
  simulate(orderId: string, status: string, amountCents: number, currency?: string): { headers: Record<string, string>; body: string; paymentId: string };
  /** Changes an existing payment (refund/chargeback) and returns a fresh notification. */
  update(paymentId: string, status: string): { headers: Record<string, string>; body: string } | null;
  sign(body: string): string;
}

export function createDevProvider(secret: string): DevPaymentProvider {
  const key = `${secret}:dev-payments`;
  const ledger = new Map<string, ProviderPayment>();
  const sign = (body: string) => hmac(key, body).toString('hex');
  const notify = (paymentId: string) => {
    const body = JSON.stringify({ type: 'payment', data: { id: paymentId } });
    return { headers: { 'content-type': 'application/json', 'x-dev-signature': sign(body) }, body };
  };
  return {
    name: 'dev',
    async createCheckout({ orderId }) {
      return { providerRef: `devpref_${orderId}`, checkoutUrl: `/dev/checkout/${orderId}` };
    },
    verifyWebhook({ headers, rawBody }) {
      const sig = headers['x-dev-signature'];
      if (!sig || !/^[0-9a-f]{64}$/.test(sig)) return null;
      if (!safeEqual(Buffer.from(sig, 'hex'), hmac(key, rawBody))) return null;
      try {
        const id = (JSON.parse(rawBody) as { data?: { id?: unknown } }).data?.id;
        return typeof id === 'string' && /^devpay_[0-9a-f]{24}$/.test(id) ? id : null;
      } catch { return null; }
    },
    async fetchPayment(id) {
      return ledger.get(id) ?? null;
    },
    simulate(orderId, status, amountCents, currency = 'BRL') {
      const id = `devpay_${randomBytes(12).toString('hex')}`;
      ledger.set(id, { id, status, amountCents, currency, externalReference: orderId });
      return { ...notify(id), paymentId: id };
    },
    update(paymentId, status) {
      const p = ledger.get(paymentId);
      if (!p) return null;
      ledger.set(paymentId, { ...p, status });
      return notify(paymentId);
    },
    sign,
  };
}
