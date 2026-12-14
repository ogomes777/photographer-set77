import { Hono } from 'hono';
import { randomInt } from 'node:crypto';
import { z } from 'zod';
import {
  generateAuthenticationOptions, generateRegistrationOptions,
  verifyAuthenticationResponse, verifyRegistrationResponse,
  type AuthenticationResponseJSON, type RegistrationResponseJSON,
} from '@simplewebauthn/server';
import { keyedHash, safeEqual } from '../crypto.ts';
import { ApiError, allowedOrigins, audit, body, deps, rateLimit, requireUser, type Env } from '../http.ts';
import { createSession, endSession } from './session.ts';

const OTP_TTL_MIN = 10;
const OTP_MAX_ATTEMPTS = 5;
const Email = z.string().trim().toLowerCase().max(254).email();

export const authRoutes = new Hono<Env>();

authRoutes.get('/me', async (c) => {
  const u = c.get('user');
  if (!u) return c.json({ user: null });
  const { db } = deps(c);
  const passkeys = await db.tx('ps_auth', null, async (q) =>
    (await q.query('SELECT count(*)::int AS n FROM ps.passkeys WHERE user_id = $1', [u.id])).rows[0]?.n ?? 0);
  return c.json({ user: { email: u.email, isStaff: u.isStaff, passkeys } });
});

// ── OTP ──────────────────────────────────────────────────────────────────────
authRoutes.post('/auth/otp/request', async (c) => {
  const { email } = await body(c, z.object({ email: Email }));
  const { db, config, mailer, clientIp } = deps(c);
  await rateLimit(c, 'otp-ip', clientIp(c), 20, 900);
  await rateLimit(c, 'otp-mail', email, 5, 900);
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await db.tx('ps_auth', null, async (q) => {
    await q.query('UPDATE ps.auth_otps SET consumed_at = now() WHERE email = $1 AND consumed_at IS NULL', [email]);
    await q.query(
      `INSERT INTO ps.auth_otps (email, code_hash, expires_at) VALUES ($1, $2, now() + make_interval(mins => $3))`,
      [email, keyedHash(config.APP_SECRET, 'otp', `${email}:${code}`), OTP_TTL_MIN]);
  });
  await mailer.send({
    to: email,
    subject: 'Seu código de acesso — PHOTOGRAPHER SET',
    text: `Seu código: ${code}\nVálido por ${OTP_TTL_MIN} minutos. Se você não pediu, ignore esta mensagem.`,
  });
  // Same answer whether or not an account exists.
  return c.json({ ok: true }, 202);
});

authRoutes.post('/auth/otp/verify', async (c) => {
  const { email, code } = await body(c, z.object({ email: Email, code: z.string().regex(/^\d{6}$/) }));
  const { db, config, clientIp } = deps(c);
  await rateLimit(c, 'otpv-ip', clientIp(c), 40, 900);
  await rateLimit(c, 'otpv-mail', email, 10, 900);
  const userId = await db.tx('ps_auth', null, async (q) => {
    const r = await q.query<{ id: string; code_hash: Buffer; attempts: number }>(
      `SELECT id, code_hash, attempts FROM ps.auth_otps
        WHERE email = $1 AND consumed_at IS NULL AND expires_at > now()
        ORDER BY created_at DESC LIMIT 1 FOR UPDATE`, [email]);
    const otp = r.rows[0];
    if (!otp) return null;
    const ok = safeEqual(otp.code_hash, keyedHash(config.APP_SECRET, 'otp', `${email}:${code}`));
    if (!ok) {
      const exhausted = otp.attempts + 1 >= OTP_MAX_ATTEMPTS;
      await q.query(`UPDATE ps.auth_otps SET attempts = attempts + 1, consumed_at = CASE WHEN $2 THEN now() END WHERE id = $1`,
        [otp.id, exhausted]);
      return null;
    }
    await q.query('UPDATE ps.auth_otps SET consumed_at = now() WHERE id = $1', [otp.id]);
    await q.query('INSERT INTO ps.users (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email]);
    const u = await q.query<{ id: string }>('SELECT id FROM ps.users WHERE email = $1', [email]);
    const id = u.rows[0]!.id;
    await createSession(c, q, id, 'otp');
    await audit(q, id, 'auth.otp_login', 'user', id);
    return id;
  });
  if (!userId) throw new ApiError(400, 'invalid_code', 'Código inválido ou expirado.');
  return c.json({ ok: true });
});

authRoutes.post('/auth/logout', async (c) => {
  await endSession(c);
  return c.json({ ok: true });
});

// ── Passkeys (WebAuthn). Biometrics/PIN stay on the device; we only see a signature. ──
const CHALLENGE_TTL_MIN = 5;

authRoutes.post('/auth/passkey/register/options', async (c) => {
  const u = requireUser(c);
  const { db, config } = deps(c);
  await rateLimit(c, 'pk-reg', u.id, 10, 900);
  const existing = await db.tx('ps_auth', null, async (q) =>
    (await q.query<{ credential_id: string; transports: string[] }>(
      'SELECT credential_id, transports FROM ps.passkeys WHERE user_id = $1', [u.id])).rows);
  const options = await generateRegistrationOptions({
    rpName: config.RP_NAME, rpID: config.RP_ID, userName: u.email,
    userID: new Uint8Array(Buffer.from(u.id.replace(/-/g, ''), 'hex')),
    attestationType: 'none',
    excludeCredentials: existing.map((p) => ({ id: p.credential_id, transports: p.transports })),
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  });
  await db.tx('ps_auth', null, (q) => q.query(
    `INSERT INTO ps.webauthn_challenges (user_id, purpose, challenge, expires_at)
     VALUES ($1, 'register', $2, now() + make_interval(mins => $3))`, [u.id, options.challenge, CHALLENGE_TTL_MIN]));
  return c.json(options);
});

authRoutes.post('/auth/passkey/register/verify', async (c) => {
  const u = requireUser(c);
  const { response } = await body(c, z.object({ response: z.custom<RegistrationResponseJSON>((v) => typeof v === 'object' && v !== null) }));
  const { db, config } = deps(c);
  const ok = await db.tx('ps_auth', null, async (q) => {
    let challengeId: string | null = null;
    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response,
        expectedChallenge: async (challenge) => {
          const r = await q.query<{ id: string }>(
            `UPDATE ps.webauthn_challenges SET consumed_at = now()
              WHERE challenge = $1 AND user_id = $2 AND purpose = 'register' AND consumed_at IS NULL AND expires_at > now()
              RETURNING id`, [challenge, u.id]);
          challengeId = r.rows[0]?.id ?? null;
          return challengeId !== null;
        },
        expectedOrigin: allowedOrigins(config),
        expectedRPID: config.RP_ID,
        requireUserVerification: true,
      });
    } catch {
      return false;
    }
    if (!verification.verified || !challengeId) return false;
    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
    await q.query(
      `INSERT INTO ps.passkeys (credential_id, user_id, public_key, counter, transports, device_type, backed_up)
       VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (credential_id) DO NOTHING`,
      [credential.id, u.id, Buffer.from(credential.publicKey), credential.counter, credential.transports ?? [], credentialDeviceType, credentialBackedUp]);
    await audit(q, u.id, 'auth.passkey_added', 'user', u.id);
    return true;
  });
  if (!ok) throw new ApiError(400, 'passkey_failed', 'Não foi possível registrar a passkey.');
  return c.json({ ok: true });
});

authRoutes.post('/auth/passkey/login/options', async (c) => {
  const { db, config, clientIp } = deps(c);
  await rateLimit(c, 'pk-login', clientIp(c), 30, 900);
  const options = await generateAuthenticationOptions({ rpID: config.RP_ID, userVerification: 'required' });
  await db.tx('ps_auth', null, (q) => q.query(
    `INSERT INTO ps.webauthn_challenges (purpose, challenge, expires_at)
     VALUES ('login', $1, now() + make_interval(mins => $2))`, [options.challenge, CHALLENGE_TTL_MIN]));
  return c.json(options);
});

authRoutes.post('/auth/passkey/login/verify', async (c) => {
  const { response } = await body(c, z.object({ response: z.custom<AuthenticationResponseJSON>((v) => typeof v === 'object' && v !== null) }));
  const { db, config, clientIp } = deps(c);
  await rateLimit(c, 'pkv-ip', clientIp(c), 30, 900);
  if (typeof response.id !== 'string' || response.id.length > 1024) throw new ApiError(400, 'passkey_failed', 'Passkey não reconhecida.');
  const userId = await db.tx('ps_auth', null, async (q) => {
    const pk = (await q.query<{ user_id: string; public_key: Buffer; counter: string; transports: string[] }>(
      'SELECT user_id, public_key, counter, transports FROM ps.passkeys WHERE credential_id = $1 FOR UPDATE', [response.id])).rows[0];
    if (!pk) return null;
    let consumed = false;
    let result;
    try {
      result = await verifyAuthenticationResponse({
        response,
        expectedChallenge: async (challenge) => {
          const r = await q.query(
            `UPDATE ps.webauthn_challenges SET consumed_at = now()
              WHERE challenge = $1 AND purpose = 'login' AND consumed_at IS NULL AND expires_at > now() RETURNING id`, [challenge]);
          consumed = (r.rowCount ?? 0) > 0;
          return consumed;
        },
        expectedOrigin: allowedOrigins(config),
        expectedRPID: config.RP_ID,
        credential: { id: response.id, publicKey: new Uint8Array(pk.public_key), counter: Number(pk.counter), transports: pk.transports as never },
        requireUserVerification: true,
      });
    } catch {
      return null;
    }
    if (!result.verified || !consumed) return null;
    await q.query('UPDATE ps.passkeys SET counter = $2, last_used_at = now() WHERE credential_id = $1',
      [response.id, result.authenticationInfo.newCounter]);
    await createSession(c, q, pk.user_id, 'passkey');
    await audit(q, pk.user_id, 'auth.passkey_login', 'user', pk.user_id);
    return pk.user_id;
  });
  if (!userId) throw new ApiError(400, 'passkey_failed', 'Passkey não reconhecida.');
  return c.json({ ok: true });
});
