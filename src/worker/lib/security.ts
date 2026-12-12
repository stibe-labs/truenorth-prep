import type { Context, Next } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { UserDTO } from '../../shared/types';
import { generateId, sha256Hex, verifySessionJwt } from './crypto';

export const SESSION_COOKIE_NAME = 'tnp_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthVariables {
  user: UserDTO | null;
  sessionJti: string | null;
}

export function getClientIp<E extends { Bindings: Env }>(c: Context<E>): string {
  return (
    c.req.header('cf-connecting-ip') ||
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  );
}

export function isDevelopmentEnv(env: Env): boolean {
  return String(env.ENVIRONMENT) === 'development';
}

export function getJwtSecret(env: Env): string {
  const secret = env.JWT_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (isDevelopmentEnv(env)) {
    return 'dev-only-replace-with-64-char-random-secret-for-local-testing-2026';
  }
  throw new Error('Server misconfiguration: JWT_SECRET must be set (>= 32 chars) in production.');
}

export function setAuthCookie<E extends { Bindings: Env }>(c: Context<E>, token: string): void {
  const isHttps = c.req.url.startsWith('https://');
  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAuthCookie<E extends { Bindings: Env }>(c: Context<E>): void {
  deleteCookie(c, SESSION_COOKIE_NAME, { path: '/' });
}

/** Distributed sliding-window edge rate limiter backed by KV */
export async function checkRateLimit(
  env: Env,
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const windowId = Math.floor(Date.now() / (windowSeconds * 1000));
  const kvKey = `rl:${bucketKey}:${windowId}`;
  const raw = await env.EXAM_KV.get(kvKey);
  const count = raw ? Number(raw) : 0;
  if (count >= limit) {
    return { allowed: false, remaining: 0 };
  }
  await env.EXAM_KV.put(kvKey, String(count + 1), { expirationTtl: windowSeconds + 15 });
  return { allowed: true, remaining: Math.max(0, limit - count - 1) };
}

/** Non-blocking security audit log tied to executionCtx.waitUntil */
export function logSecurityEvent<E extends { Bindings: Env }>(
  c: Context<E>,
  eventType: string,
  actorUserId: string | null,
  details: Record<string, unknown> = {}
): void {
  const ip = getClientIp(c);
  const ua = (c.req.header('user-agent') || '').slice(0, 240);
  const id = generateId('sec');
  const writePromise = c.env.DB.prepare(
    `INSERT INTO security_audit_logs (id, event_type, actor_user_id, ip_address, user_agent, details_json)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(id, eventType, actorUserId, ip, ua, JSON.stringify(details))
    .run()
    .catch(() => {
      // Never crash request flow on audit log error
    });
  try {
    c.executionCtx.waitUntil(writePromise);
  } catch {
    void writePromise;
  }
}

/** Canonical Cloudflare Turnstile Siteverify (strictly fail-closed when TURNSTILE_SECRET is configured) */
export async function verifyTurnstileIfConfigured(
  env: Env,
  token: string | undefined,
  expectedAction: string,
  clientIp: string
): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET?.trim();
  if (!secret) {
    // Turnstile verification activates automatically once TURNSTILE_SECRET is configured
    return true;
  }
  if (!token || token.length === 0 || token.length > 2048) return false;

  const allowedHostnames = new Set(
    (env.TURNSTILE_HOSTNAMES || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  if (allowedHostnames.size === 0) return false;

  try {
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({
        secret,
        response: token,
        remoteip: clientIp,
      }),
    });
    if (!resp.ok) return false;
    const data = (await resp.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };
    return (
      data.success === true &&
      data.action === expectedAction &&
      typeof data.hostname === 'string' &&
      allowedHostnames.has(data.hostname)
    );
  } catch {
    return false;
  }
}

/** CSRF Origin check for all cookie-authenticated state-changing requests (Security Pillar #4) */
export function verifyCsrfOrigin<E extends { Bindings: Env }>(c: Context<E>): boolean {
  const method = c.req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  // Stripe webhooks use HMAC signature, not browser cookies
  if (c.req.path === '/api/webhooks/stripe') return true;

  const secFetchSite = c.req.header('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'same-site' && secFetchSite !== 'none') {
    return false;
  }

  const origin = c.req.header('origin');
  if (!origin) {
    // Non-browser curl/API tests without cookies or same-origin requests without Origin header
    return !getCookie(c, SESSION_COOKIE_NAME) || isDevelopmentEnv(c.env);
  }

  const allowed = new Set(
    (c.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  // Always allow the Worker's own origin
  try {
    allowed.add(new URL(c.req.url).origin);
  } catch {
    // ignore
  }
  return allowed.has(origin);
}

/** Resolves authenticated user from HttpOnly signed JWT + single-session KV lock + D1 active check */
export async function resolveOptionalAuth(
  c: Context<{ Bindings: Env; Variables: AuthVariables }>,
  next: Next
): Promise<Response | void> {
  c.set('user', null);
  c.set('sessionJti', null);

  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (!token) {
    await next();
    return;
  }

  let secret: string;
  try {
    secret = getJwtSecret(c.env);
  } catch {
    await next();
    return;
  }

  const payload = await verifySessionJwt(token, secret);
  if (!payload) {
    clearAuthCookie(c);
    await next();
    return;
  }

  // Anti-piracy single-active-session lock in KV (prevents credential sharing across concurrent devices)
  const activeJti = await c.env.EXAM_KV.get(`active_jti:${payload.sub}`);
  if (activeJti && activeJti !== payload.jti) {
    clearAuthCookie(c);
    await next();
    return;
  }

  const tokenHash = await sha256Hex(token);
  const row = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.full_name, u.role, u.locale, u.is_active, u.created_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     LIMIT 1`
  )
    .bind(tokenHash)
    .first<{
      id: string;
      email: string;
      full_name: string;
      role: 'student' | 'admin';
      locale: 'en' | 'fr';
      is_active: number;
      created_at: string;
    }>();

  if (!row || row.is_active !== 1) {
    clearAuthCookie(c);
    await next();
    return;
  }

  c.set('user', {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    locale: row.locale,
    createdAt: row.created_at,
  });
  c.set('sessionJti', payload.jti);
  await next();
}

export async function requireAuth(
  c: Context<{ Bindings: Env; Variables: AuthVariables }>,
  next: Next
): Promise<Response | void> {
  if (!c.get('user')) {
    return c.json({ error: 'Authentication required. Please log in.' }, 401);
  }
  await next();
}

export async function requireAdmin(
  c: Context<{ Bindings: Env; Variables: AuthVariables }>,
  next: Next
): Promise<Response | void> {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'Authentication required.' }, 401);
  }
  if (user.role !== 'admin') {
    logSecurityEvent(c, 'ADMIN_FORBIDDEN', user.id, { path: c.req.path });
    return c.json({ error: 'Administrator access required.' }, 403);
  }
  await next();
}
