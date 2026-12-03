import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Binds a partner token to a short-lived, httpOnly session cookie.
 *
 * /api/token sets the cookie alongside the token it returns. /api/proxy only
 * forwards requests whose partner-token header matches an unexpired cookie, so a
 * token copied out of the page (or pulled with curl) stops working at the proxy
 * once the session expires, and cannot be replayed without the cookie.
 *
 * Server-only: never import this from client components.
 */

export const SESSION_COOKIE = 'bk_ps';

const DEFAULT_TTL_SECONDS = 30 * 60;

export const SESSION_TTL_MS =
  (Number(process.env.TOKEN_SESSION_TTL_SECONDS) || DEFAULT_TTL_SECONDS) * 1000;

function getSecret(): string {
  const explicit = process.env.TOKEN_SIGNING_SECRET;
  if (explicit) return explicit;
  // Derive a stable secret from the partner key so no extra env var is required.
  const apiKey = process.env.PARTNER_API_KEY;
  if (!apiKey) throw new Error('TOKEN_SIGNING_SECRET or PARTNER_API_KEY must be set');
  return createHmac('sha256', apiKey.trim()).update('bk-token-session-v1').digest('hex');
}

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex').slice(0, 32);

const sign = (payload: string) =>
  createHmac('sha256', getSecret()).update(payload).digest('hex');

/** Returns the cookie value and its absolute expiry (ms since epoch). */
export function createSession(token: string): { value: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `${expiresAt}.${hashToken(token)}`;
  return { value: `${payload}.${sign(payload)}`, expiresAt };
}

export function verifySession(cookieValue: string | undefined, token: string | null): boolean {
  if (!cookieValue || !token) return false;

  const parts = cookieValue.split('.');
  if (parts.length !== 3) return false;
  const [exp, tokenHash, sig] = parts;

  const expected = Buffer.from(sign(`${exp}.${tokenHash}`), 'hex');
  const actual = Buffer.from(sig, 'hex');
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;

  if (!(Number(exp) > Date.now())) return false;
  return tokenHash === hashToken(token);
}
