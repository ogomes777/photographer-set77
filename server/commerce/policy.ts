// Pure commerce policy (port of starter/engines/commerce.mjs). Callers must pass TRUSTED data
// read by the server; nothing here may be fed values from the browser.

export class PolicyError extends Error {}

export function quote(photoIds: readonly string[], trustedPrices: ReadonlyMap<string, number>, permittedIds: ReadonlySet<string>) {
  if (!Array.isArray(photoIds) || photoIds.length === 0 || photoIds.length > 100) throw new PolicyError('Invalid cart');
  const ids = [...new Set(photoIds)];
  let total = 0;
  for (const id of ids) {
    if (!permittedIds.has(id)) throw new PolicyError('Not permitted');
    const cents = trustedPrices.get(id);
    if (cents === undefined || !Number.isSafeInteger(cents) || cents <= 0) throw new PolicyError('Invalid price');
    total += cents;
    if (!Number.isSafeInteger(total)) throw new PolicyError('Total overflow');
  }
  return { ids, totalCents: total, currency: 'BRL' as const };
}

export interface OrderFacts { id: string; state: string; currency: string; totalCents: number; itemsSumCents: number }
export interface PaymentFacts { status: string; externalReference: string | null; currency: string; amountCents: number }

/** True only when a confirmed provider payment exactly settles this order. */
export function matchesPayment(order: OrderFacts, payment: PaymentFacts): boolean {
  return (
    (order.state === 'pending' || order.state === 'failed') &&
    payment.status === 'approved' &&
    payment.externalReference === order.id &&
    payment.currency === 'BRL' && order.currency === 'BRL' &&
    Number.isSafeInteger(order.totalCents) && order.totalCents > 0 &&
    order.itemsSumCents === order.totalCents &&
    payment.amountCents === order.totalCents
  );
}

/** Next order state for a provider status, or null when nothing should change. */
export function nextOrderState(current: string, providerStatus: string, matches: boolean): string | null {
  if (providerStatus === 'approved') return matches ? 'paid' : null;
  if (current === 'pending' && (providerStatus === 'rejected')) return 'failed';
  if (current === 'pending' && providerStatus === 'cancelled') return 'cancelled';
  if (current === 'paid' && providerStatus === 'refunded') return 'refunded';
  if (current === 'paid' && providerStatus === 'charged_back') return 'charged_back';
  return null;
}
