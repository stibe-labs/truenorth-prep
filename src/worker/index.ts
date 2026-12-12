import { Hono } from 'hono';
import {
  type AuthVariables,
  isDevelopmentEnv,
  logSecurityEvent,
  resolveOptionalAuth,
  verifyCsrfOrigin,
} from './lib/security';
import { adminRoutes } from './routes/admin';
import { attemptRoutes } from './routes/attempts';
import { authRoutes } from './routes/auth';
import { billingRoutes, stripeWebhookRoutes } from './routes/billing';
import { examRoutes } from './routes/exams';
import { privacyRoutes } from './routes/privacy';

const app = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

// 1. Security Headers + Strict Allowlisted CORS + Structured Observability Logging
app.use('/api/*', async (c, next) => {
  const startedAt = Date.now();
  const origin = c.req.header('origin');
  const allowedOrigins = new Set(
    (c.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  try {
    allowedOrigins.add(new URL(c.req.url).origin);
  } catch {
    // ignore
  }

  if (c.req.method === 'OPTIONS') {
    const res = c.body(null, 204);
    if (origin && allowedOrigins.has(origin)) {
      res.headers.set('Access-Control-Allow-Origin', origin);
      res.headers.set('Access-Control-Allow-Credentials', 'true');
      res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Idempotency-Key');
      res.headers.set('Vary', 'Origin');
    }
    return res;
  }

  // CSRF Origin Guard on all state-changing routes (Security Pillar #4)
  if (!verifyCsrfOrigin(c)) {
    logSecurityEvent(c, 'CSRF_REJECTED', null, { path: c.req.path, origin: origin ?? 'none' });
    return c.json({ error: 'Cross-origin request rejected.' }, 403);
  }

  await next();

  // Enterprise 27-Pillar Security Headers
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'SAMEORIGIN');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  c.header(
    'Content-Security-Policy',
    "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self';"
  );
  if (!isDevelopmentEnv(c.env)) {
    c.header('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }
  if (origin && allowedOrigins.has(origin)) {
    c.header('Access-Control-Allow-Origin', origin);
    c.header('Access-Control-Allow-Credentials', 'true');
    c.header('Vary', 'Origin');
  }

  console.log(
    JSON.stringify({
      event: 'api_request',
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      durationMs: Date.now() - startedAt,
    })
  );
});

// 2. Resolve optional auth across API routes
app.use('/api/*', resolveOptionalAuth);

// 3. Sanitized Health Endpoint (never leaks env, secrets, or stack traces)
app.get('/api/health', async (c) => {
  try {
    await c.env.DB.prepare('SELECT 1 AS ok').first();
    return c.json({ status: 'ok', service: 'truenorth-prep-edge' });
  } catch {
    return c.json({ status: 'degraded' }, 503);
  }
});

// 4. Mount Domain Routes
app.route('/api/auth', authRoutes);
app.route('/api/exams', examRoutes);
app.route('/api/attempts', attemptRoutes);
app.route('/api/billing', billingRoutes);
app.route('/api/webhooks', stripeWebhookRoutes);
app.route('/api/privacy', privacyRoutes);
app.route('/api/admin', adminRoutes);

app.notFound((c) => {
  if (c.req.path.startsWith('/api/')) {
    return c.json({ error: 'API endpoint not found.' }, 404);
  }
  return c.env.ASSETS.fetch(c.req.raw);
});

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      event: 'unhandled_worker_error',
      path: c.req.path,
      message: err.message.slice(0, 200),
    })
  );
  return c.json({ error: 'An unexpected error occurred. Please try again.' }, 500);
});

export default app;
