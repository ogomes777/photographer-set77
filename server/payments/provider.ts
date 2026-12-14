export type ProviderName = 'dev' | 'mercadopago';

export interface ProviderPayment {
  id: string;
  /** Provider status, normalized to lower-case (approved, pending, in_process, rejected,
   *  cancelled, refunded, charged_back, …). */
  status: string;
  amountCents: number;
  currency: string;
  externalReference: string | null;
}

export interface CheckoutInput {
  orderId: string;
  totalCents: number;
  items: { photoId: string; cents: number }[];
}

export interface WebhookInput {
  headers: Record<string, string | undefined>;
  query: Record<string, string | undefined>;
  rawBody: string;
}

export interface PaymentProvider {
  name: ProviderName;
  createCheckout(input: CheckoutInput): Promise<{ providerRef: string; checkoutUrl: string }>;
  /** Verifies the notification's authenticity. Returns the payment id to look up, or null. */
  verifyWebhook(input: WebhookInput): string | null;
  /** Server-to-server lookup of the payment's current state (never trust the notification body). */
  fetchPayment(paymentId: string): Promise<ProviderPayment | null>;
}

/** Converts a decimal amount from a provider into integer cents without float drift. */
export function toCents(amount: unknown): number | null {
  const s = typeof amount === 'number' ? amount.toFixed(2) : typeof amount === 'string' ? amount : null;
  if (s === null || !/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null;
  const [int, frac = ''] = s.split('.');
  return Number(int) * 100 + Number(frac.padEnd(2, '0'));
}
