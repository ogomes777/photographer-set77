import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { call, login, setup, type Harness } from './harness.ts';

let h: Harness;
beforeAll(async () => { h = await setup(); });
afterAll(async () => { await h?.close(); });

const lastCode = (email: string) => /(\d{6})/.exec(h.mailer.outbox().filter((m) => m.to === email).at(-1)?.text ?? '')?.[1];

describe('auth', () => {
  it('OTP login sets an HttpOnly SameSite cookie and /me reflects it', async () => {
    const cookie = await login(h, 'ana@example.test');
    const me = await call(h, 'GET', '/api/me', { cookie });
    expect(me.data.user).toEqual({ email: 'ana@example.test', isStaff: false, passkeys: 0 });
    const r = await call(h, 'POST', '/api/auth/otp/request', { json: { email: 'ana2@example.test' } });
    expect(r.status).toBe(202);
    const v = await call(h, 'POST', '/api/auth/otp/verify', { json: { email: 'ana2@example.test', code: lastCode('ana2@example.test') } });
    expect(v.res.headers.get('set-cookie')).toMatch(/HttpOnly/);
    expect(v.res.headers.get('set-cookie')).toMatch(/SameSite=Lax/);
  });

  it('codes are single-use and die after 5 wrong attempts', async () => {
    const email = 'brute@example.test';
    await call(h, 'POST', '/api/auth/otp/request', { json: { email } });
    const good = lastCode(email)!;
    const wrong = good === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) {
      expect((await call(h, 'POST', '/api/auth/otp/verify', { json: { email, code: wrong } })).status).toBe(400);
    }
    expect((await call(h, 'POST', '/api/auth/otp/verify', { json: { email, code: good } })).status).toBe(400);
  });

  it('a used code cannot be replayed; requesting a new code invalidates the old one', async () => {
    const email = 'replay@example.test';
    await call(h, 'POST', '/api/auth/otp/request', { json: { email } });
    const first = lastCode(email)!;
    await call(h, 'POST', '/api/auth/otp/request', { json: { email } });
    const second = lastCode(email)!;
    if (first !== second) expect((await call(h, 'POST', '/api/auth/otp/verify', { json: { email, code: first } })).status).toBe(400);
    expect((await call(h, 'POST', '/api/auth/otp/verify', { json: { email, code: second } })).status).toBe(200);
    expect((await call(h, 'POST', '/api/auth/otp/verify', { json: { email, code: second } })).status).toBe(400);
  });

  it('OTP requests are rate limited per address', async () => {
    const email = 'flood@example.test';
    const statuses = [];
    for (let i = 0; i < 7; i++) statuses.push((await call(h, 'POST', '/api/auth/otp/request', { json: { email } })).status);
    expect(statuses.slice(0, 5).every((s) => s === 202)).toBe(true);
    expect(statuses.at(-1)).toBe(429);
  });

  it('logout revokes the session server-side', async () => {
    const cookie = await login(h, 'bye@example.test');
    await call(h, 'POST', '/api/auth/logout', { cookie });
    expect((await call(h, 'GET', '/api/me', { cookie })).data.user).toBeNull();
  });

  it('state-changing requests from a foreign or missing Origin are refused (CSRF)', async () => {
    expect((await call(h, 'POST', '/api/auth/otp/request', { origin: 'https://evil.example', json: { email: 'x@example.test' } })).status).toBe(403);
    expect((await call(h, 'POST', '/api/auth/otp/request', { origin: null, json: { email: 'x@example.test' } })).status).toBe(403);
  });

  it('forged or unknown session cookies are anonymous', async () => {
    expect((await call(h, 'GET', '/api/me', { cookie: 'ps_sid=' + 'A'.repeat(43) })).data.user).toBeNull();
  });

  it('passkey endpoints: registration needs a session; bogus assertions are refused', async () => {
    expect((await call(h, 'POST', '/api/auth/passkey/register/options', { json: {} })).status).toBe(401);
    const cookie = await login(h, 'pk@example.test');
    const opts = await call(h, 'POST', '/api/auth/passkey/register/options', { cookie, json: {} });
    expect(opts.status).toBe(200);
    expect(opts.data.authenticatorSelection.userVerification).toBe('required');
    expect(opts.data.rp.id).toBe('localhost');
    const lo = await call(h, 'POST', '/api/auth/passkey/login/options', { json: {} });
    expect(lo.data.challenge).toBeTruthy();
    const bad = await call(h, 'POST', '/api/auth/passkey/login/verify', { json: { response: { id: 'nope', rawId: 'nope', type: 'public-key', response: {} } } });
    expect(bad.status).toBe(400);
  });

  it('quote form: honeypot stores nothing, consent is mandatory, valid input is stored', async () => {
    const base = { name: 'Teste', contact: 'teste@example.test', kind: 'retrato' };
    expect((await call(h, 'POST', '/api/quotes', { json: { ...base, consent: false } })).status).toBe(422);
    expect((await call(h, 'POST', '/api/quotes', { json: { ...base, consent: true, website: 'spam' } })).status).toBe(202);
    expect((await call(h, 'POST', '/api/quotes', { json: { ...base, consent: true } })).status).toBe(201);
    const n = await h.superDb.query('SELECT count(*)::int AS n FROM ps.quotes');
    expect(n.rows[0].n).toBe(1);
  });
});
