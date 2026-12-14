import { describe, expect, it } from 'vitest';
import { createHmac } from 'node:crypto';
import { formatRedeemCode, normalizeRedeemCode, redeemCode, signToken, verifyToken } from '../../server/crypto.ts';
import { matchesPayment, nextOrderState, quote } from '../../server/commerce/policy.ts';
import { toCents } from '../../server/payments/provider.ts';
import { createMercadoPagoProvider } from '../../server/payments/mercadopago.ts';
import { loadConfig } from '../../server/config.ts';

const order = { id: 'o1', state: 'pending', currency: 'BRL', totalCents: 5000, itemsSumCents: 5000 };
const pay = { status: 'approved', externalReference: 'o1', currency: 'BRL', amountCents: 5000 };

describe('commerce policy', () => {
  it('quote dedupes and requires permission + trusted price', () => {
    expect(quote(['a', 'a', 'b'], new Map([['a', 100], ['b', 250]]), new Set(['a', 'b']))).toEqual({ ids: ['a', 'b'], totalCents: 350, currency: 'BRL' });
    expect(() => quote(['c'], new Map([['c', 1]]), new Set())).toThrow();
    expect(() => quote([], new Map(), new Set())).toThrow();
    expect(() => quote(['a'], new Map([['a', 1.5]]), new Set(['a']))).toThrow();
  });
  it('matchesPayment demands exact settlement', () => {
    expect(matchesPayment(order, pay)).toBe(true);
    expect(matchesPayment(order, { ...pay, amountCents: 4999 })).toBe(false);
    expect(matchesPayment(order, { ...pay, currency: 'USD' })).toBe(false);
    expect(matchesPayment(order, { ...pay, externalReference: 'o2' })).toBe(false);
    expect(matchesPayment(order, { ...pay, status: 'pending' })).toBe(false);
    expect(matchesPayment({ ...order, state: 'paid' }, pay)).toBe(false);
    expect(matchesPayment({ ...order, itemsSumCents: 1 }, pay)).toBe(false);
  });
  it('state machine', () => {
    expect(nextOrderState('pending', 'approved', true)).toBe('paid');
    expect(nextOrderState('pending', 'approved', false)).toBeNull();
    expect(nextOrderState('pending', 'rejected', false)).toBe('failed');
    expect(nextOrderState('paid', 'refunded', false)).toBe('refunded');
    expect(nextOrderState('paid', 'pending', false)).toBeNull(); // out-of-order notification
  });
  it('toCents parses provider decimals without float drift', () => {
    expect(toCents('24.50')).toBe(2450);
    expect(toCents(0.29)).toBe(29);
    expect(toCents(19.99)).toBe(1999);
    expect(toCents('1e3')).toBeNull();
    expect(toCents(-1)).toBeNull();
  });
});

describe('tokens and codes', () => {
  const secret = 'k'.repeat(48);
  it('signed tokens expire and are audience-bound', () => {
    const now = Date.now();
    const t = signToken(secret, 'file', { uid: 'u', pid: 'p' }, 120, now);
    expect(verifyToken(secret, 'file', t, now)).toMatchObject({ uid: 'u', pid: 'p' });
    expect(verifyToken(secret, 'other', t, now)).toBeNull();
    expect(verifyToken(secret, 'file', t, now + 121_000)).toBeNull();
    expect(verifyToken('x'.repeat(48), 'file', t, now)).toBeNull();
  });
  it('redeem codes carry >=128 bits and normalize typing mistakes', () => {
    const c = redeemCode();
    expect(c).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
    expect(26 * 5).toBeGreaterThanOrEqual(128);
    expect(normalizeRedeemCode(formatRedeemCode(c).toLowerCase())).toBe(c);
    expect(normalizeRedeemCode('short')).toBeNull();
    const codes = new Set(Array.from({ length: 2000 }, redeemCode));
    expect(codes.size).toBe(2000);
  });
});

describe('configuration guards', () => {
  const base = { DATABASE_URL: 'postgres://x@127.0.0.1/x', APP_SECRET: 'a'.repeat(48) };
  it('refuses the dev payment simulator and dev mailer in production', () => {
    expect(() => loadConfig({ ...base, APP_ENV: 'production', PAYMENTS_PROVIDER: 'dev', PUBLIC_ORIGIN: 'https://x.example', MAIL_TRANSPORT: 'disabled' })).toThrow(/forbidden/);
    expect(() => loadConfig({ ...base, APP_ENV: 'production', PAYMENTS_PROVIDER: 'disabled', PUBLIC_ORIGIN: 'https://x.example' })).toThrow(/forbidden/);
  });
  it('requires credentials for mercadopago and a long secret', () => {
    expect(() => loadConfig({ ...base, PAYMENTS_PROVIDER: 'mercadopago' })).toThrow();
    expect(() => loadConfig({ ...base, APP_SECRET: 'short' })).toThrow();
  });
});

describe('mercadopago adapter (offline; NOT activated)', () => {
  const secret = 'test-secret';
  const mp = createMercadoPagoProvider({ accessToken: 'TEST', webhookSecret: secret, publicOrigin: 'https://x.example', fetchImpl: async () => new Response('{}') });
  const sign = (id: string, req: string, ts: string) => createHmac('sha256', secret).update(`id:${id};request-id:${req};ts:${ts};`).digest('hex');
  it('accepts a correctly signed notification and rejects tampering, staleness and missing headers', () => {
    const ts = String(Math.floor(Date.now() / 1000));
    const good = { headers: { 'x-signature': `ts=${ts},v1=${sign('123', 'r-1', ts)}`, 'x-request-id': 'r-1' }, query: { 'data.id': '123' }, rawBody: '' };
    expect(mp.verifyWebhook(good)).toBe('123');
    expect(mp.verifyWebhook({ ...good, query: { 'data.id': '124' } })).toBeNull();
    expect(mp.verifyWebhook({ ...good, headers: { ...good.headers, 'x-request-id': 'r-2' } })).toBeNull();
    const old = String(Math.floor(Date.now() / 1000) - 3600);
    expect(mp.verifyWebhook({ ...good, headers: { 'x-signature': `ts=${old},v1=${sign('123', 'r-1', old)}`, 'x-request-id': 'r-1' } })).toBeNull();
    expect(mp.verifyWebhook({ headers: {}, query: {}, rawBody: '' })).toBeNull();
  });
  it('maps a provider payment into integer cents', async () => {
    const p = createMercadoPagoProvider({ accessToken: 'T', webhookSecret: 's', publicOrigin: 'https://x.example',
      fetchImpl: async () => new Response(JSON.stringify({ id: 99, status: 'approved', transaction_amount: 24.5, currency_id: 'BRL', external_reference: 'o1' })) });
    expect(await p.fetchPayment('99')).toEqual({ id: '99', status: 'approved', amountCents: 2450, currency: 'BRL', externalReference: 'o1' });
  });
});
