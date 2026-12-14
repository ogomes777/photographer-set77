import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const b64url = (buf: Buffer): string => buf.toString('base64url');

/** Opaque random token, `bytes` of entropy (default 32 = 256 bits), base64url. */
export function randomToken(bytes = 32): string {
  return b64url(randomBytes(bytes));
}

export function sha256(data: string | Buffer): Buffer {
  return createHash('sha256').update(data).digest();
}

export function hmac(key: string, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest();
}

export function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Keyed hash used for secrets stored at rest (session tokens, OTPs, redeem tokens). */
export function keyedHash(secret: string, purpose: string, value: string): Buffer {
  return hmac(secret, `${purpose}\u0000${value}`);
}

type Claims = Record<string, string | number>;

/** Compact signed token: base64url(json).base64url(hmac). Not encrypted — no secrets inside. */
export function signToken(secret: string, aud: string, claims: Claims, ttlSeconds: number, now = Date.now()): string {
  const body = b64url(Buffer.from(JSON.stringify({ ...claims, aud, exp: Math.floor(now / 1000) + ttlSeconds })));
  return `${body}.${b64url(hmac(secret, `${aud}.${body}`))}`;
}

export function verifyToken(secret: string, aud: string, token: string, now = Date.now()): Claims | null {
  if (typeof token !== 'string' || token.length > 2048) return null;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [body, sig] = parts as [string, string];
  let given: Buffer;
  try { given = Buffer.from(sig, 'base64url'); } catch { return null; }
  if (!safeEqual(given, hmac(secret, `${aud}.${body}`))) return null;
  try {
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Claims;
    if (claims.aud !== aud || typeof claims.exp !== 'number' || claims.exp * 1000 <= now) return null;
    return claims;
  } catch {
    return null;
  }
}

/** Human-typeable redemption code: 26 chars of Crockford base32 = 130 bits. */
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function redeemCode(): string {
  const bytes = randomBytes(17);
  let bits = 0n;
  for (const b of bytes) bits = (bits << 8n) | BigInt(b);
  let out = '';
  for (let i = 0; i < 26; i++) { out = CROCKFORD[Number(bits & 31n)] + out; bits >>= 5n; }
  return out;
}

/** Normalizes user input: uppercase, strips separators, maps ambiguous letters (I/L→1, O→0). */
export function normalizeRedeemCode(input: string): string | null {
  if (typeof input !== 'string' || input.length > 64) return null;
  const s = input.toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0');
  return /^[0-9A-HJKMNP-TV-Z]{26}$/.test(s) ? s : null;
}

export function formatRedeemCode(code: string): string {
  return code.match(/.{1,5}/g)?.join('-') ?? code;
}
