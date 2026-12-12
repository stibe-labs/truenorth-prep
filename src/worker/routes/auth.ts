import { Hono } from 'hono';
import {
  generateId,
  hashPassword,
  runDummyPasswordCheck,
  sha256Hex,
  signSessionJwt,
  verifyPassword,
} from '../lib/crypto';
import {
  type AuthVariables,
  SESSION_TTL_SECONDS,
  checkRateLimit,
  clearAuthCookie,
  getClientIp,
  getJwtSecret,
  logSecurityEvent,
  requireAuth,
  setAuthCookie,
  verifyTurnstileIfConfigured,
} from '../lib/security';
import { loginSchema, registerSchema } from '../lib/validation';

const POLICY_VERSION = '2026-03';

export const authRoutes = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

authRoutes.post('/register', async (c) => {
  const ip = getClientIp(c);
  const rl = await checkRateLimit(c.env, `reg:${ip}`, 10, 600);
  if (!rl.allowed) {
    logSecurityEvent(c, 'RATE_LIMIT_REGISTER', null, { ip });
    return c.json({ error: 'Too many signup attempts. Please wait a few minutes.' }, 429);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' }, 400);
  }

  const { fullName, email, password, locale, marketingOptIn, turnstileToken } = parsed.data;
  const turnstileOk = await verifyTurnstileIfConfigured(c.env, turnstileToken, 'signup', ip);
  if (!turnstileOk) {
    logSecurityEvent(c, 'TURNSTILE_FAILED', null, { action: 'signup' });
    return c.json({ error: 'Bot verification failed. Please retry.' }, 403);
  }

  const existing = await c.env.DB.prepare(`SELECT id FROM users WHERE email = ? LIMIT 1`)
    .bind(email)
    .first<{ id: string }>();
  if (existing) {
    return c.json({ error: 'An account with this email already exists. Please log in.' }, 409);
  }

  const userId = generateId('usr');
  const passwordHash = await hashPassword(password);
  const jti = generateId('jti');
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + SESSION_TTL_SECONDS;
  const expiresAtIso = new Date(expSec * 1000).toISOString();
  const ua = (c.req.header('user-agent') || '').slice(0, 240);

  const token = await signSessionJwt(
    { sub: userId, role: 'student', jti, iat: nowSec, exp: expSec },
    getJwtSecret(c.env)
  );
  const tokenHash = await sha256Hex(token);

  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO users (id, email, password_hash, full_name, role, locale, is_active)
       VALUES (?, ?, ?, ?, 'student', ?, 1)`
    ).bind(userId, email, passwordHash, fullName, locale),
    c.env.DB.prepare(
      `INSERT INTO user_consents (id, user_id, consent_type, policy_version, granted, ip_address, user_agent)
       VALUES (?, ?, 'tos_privacy', ?, 1, ?, ?)`
    ).bind(generateId('cns'), userId, POLICY_VERSION, ip, ua),
    c.env.DB.prepare(
      `INSERT INTO user_consents (id, user_id, consent_type, policy_version, granted, ip_address, user_agent)
       VALUES (?, ?, 'marketing', ?, ?, ?, ?)`
    ).bind(generateId('cns'), userId, POLICY_VERSION, marketingOptIn ? 1 : 0, ip, ua),
    c.env.DB.prepare(
      `INSERT INTO sessions (id, user_id, jti, token_hash, ip_address, user_agent, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(generateId('ses'), userId, jti, tokenHash, ip, ua, expiresAtIso),
  ]);

  await c.env.EXAM_KV.put(`active_jti:${userId}`, jti, { expirationTtl: SESSION_TTL_SECONDS });
  setAuthCookie(c, token);

  return c.json(
    {
      user: {
        id: userId,
        email,
        fullName,
        role: 'student',
        locale,
        createdAt: new Date().toISOString(),
      },
    },
    201
  );
});

authRoutes.post('/login', async (c) => {
  const ip = getClientIp(c);
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Please enter a valid email and password.' }, 400);
  }

  const { email, password, turnstileToken } = parsed.data;
  const rl = await checkRateLimit(c.env, `login:${ip}:${email}`, 12, 300);
  if (!rl.allowed) {
    logSecurityEvent(c, 'LOGIN_RATE_LIMITED', null, { email });
    return c.json({ error: 'Too many login attempts. Please wait 5 minutes.' }, 429);
  }

  const turnstileOk = await verifyTurnstileIfConfigured(c.env, turnstileToken, 'login', ip);
  if (!turnstileOk) {
    logSecurityEvent(c, 'TURNSTILE_FAILED', null, { action: 'login' });
    return c.json({ error: 'Bot verification failed. Please retry.' }, 403);
  }

  const user = await c.env.DB.prepare(
    `SELECT id, email, password_hash, full_name, role, locale, is_active, created_at
     FROM users WHERE email = ? LIMIT 1`
  )
    .bind(email)
    .first<{
      id: string;
      email: string;
      password_hash: string;
      full_name: string;
      role: 'student' | 'admin';
      locale: 'en' | 'fr';
      is_active: number;
      created_at: string;
    }>();

  if (!user) {
    await runDummyPasswordCheck(password);
    logSecurityEvent(c, 'LOGIN_FAILED', null, { reason: 'unknown_email' });
    return c.json({ error: 'Invalid email or password.' }, 401);
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid || user.is_active !== 1) {
    logSecurityEvent(c, 'LOGIN_FAILED', user.id, { reason: valid ? 'inactive' : 'bad_password' });
    return c.json({ error: 'Invalid email or password.' }, 401);
  }

  const jti = generateId('jti');
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + SESSION_TTL_SECONDS;
  const expiresAtIso = new Date(expSec * 1000).toISOString();
  const ua = (c.req.header('user-agent') || '').slice(0, 240);

  const token = await signSessionJwt(
    { sub: user.id, role: user.role, jti, iat: nowSec, exp: expSec },
    getJwtSecret(c.env)
  );
  const tokenHash = await sha256Hex(token);

  // Revoke prior active sessions atomically + insert new session (Single-Session Concurrency Enforcement)
  await c.env.DB.batch([
    c.env.DB.prepare(
      `UPDATE sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE user_id = ? AND revoked_at IS NULL`
    ).bind(user.id),
    c.env.DB.prepare(
      `INSERT INTO sessions (id, user_id, jti, token_hash, ip_address, user_agent, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(generateId('ses'), user.id, jti, tokenHash, ip, ua, expiresAtIso),
  ]);

  await c.env.EXAM_KV.put(`active_jti:${user.id}`, jti, { expirationTtl: SESSION_TTL_SECONDS });
  setAuthCookie(c, token);

  return c.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      locale: user.locale,
      createdAt: user.created_at,
    },
  });
});

authRoutes.post('/logout', async (c) => {
  const user = c.get('user');
  const jti = c.get('sessionJti');
  if (user && jti) {
    await c.env.DB.prepare(
      `UPDATE sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE jti = ?`
    )
      .bind(jti)
      .run();
    await c.env.EXAM_KV.delete(`active_jti:${user.id}`);
  }
  clearAuthCookie(c);
  return c.json({ ok: true });
});

authRoutes.get('/me', (c) => {
  return c.json({ user: c.get('user') });
});

authRoutes.get('/dashboard', requireAuth, async (c) => {
  const user = c.get('user')!;

  const [examsRes, entRes, attemptsRes, fsrsRes, statsRes] = await Promise.all([
    c.env.DB.prepare(
      `SELECT e.id, e.slug, e.locale, e.title, e.short_title, e.agency, e.province, e.description,
              e.price_cents, e.access_days, e.official_question_count, e.official_duration_minutes,
              e.duration_seconds, e.pass_threshold_pct, e.competency_min_pct, e.negative_marking_penalty,
              e.retake_wait_label, e.highlights_json, e.is_featured, e.published_version, e.is_published,
              (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id AND q.is_active = 1) AS seeded_count
       FROM exams e
       WHERE e.is_published = 1
       ORDER BY e.is_featured DESC, e.slug ASC`
    ).all(),
    c.env.DB.prepare(
      `SELECT ent.exam_id, e.slug AS exam_slug, e.title AS exam_title, ent.expires_at, ent.status
       FROM entitlements ent
       INNER JOIN exams e ON e.id = ent.exam_id
       WHERE ent.user_id = ? AND ent.status = 'active' AND ent.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       ORDER BY ent.expires_at DESC`
    )
      .bind(user.id)
      .all<{
        exam_id: string;
        exam_slug: string;
        exam_title: string;
        expires_at: string;
        status: string;
      }>(),
    c.env.DB.prepare(
      `SELECT a.id, a.exam_id, e.slug AS exam_slug, e.title AS exam_title, a.mode, a.status,
              a.raw_score, a.max_score, a.percentage, a.passed, a.avg_seconds_per_q,
              a.started_at, a.completed_at
       FROM exam_attempts a
       INNER JOIN exams e ON e.id = a.exam_id
       WHERE a.user_id = ?
       ORDER BY a.started_at DESC
       LIMIT 15`
    )
      .bind(user.id)
      .all<{
        id: string;
        exam_id: string;
        exam_slug: string;
        exam_title: string;
        mode: 'exam' | 'practice' | 'weak_drill' | 'demo';
        status: 'in_progress' | 'completed' | 'expired';
        raw_score: number;
        max_score: number;
        percentage: number;
        passed: number;
        avg_seconds_per_q: number;
        started_at: string;
        completed_at: string | null;
      }>(),
    c.env.DB.prepare(
      `SELECT COUNT(*) AS due_count
       FROM fsrs_cards
       WHERE user_id = ? AND due_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
    )
      .bind(user.id)
      .first<{ due_count: number }>(),
    c.env.DB.prepare(
      `SELECT COUNT(*) AS completed_attempts,
              COALESCE(SUM(max_score), 0) AS total_qs,
              AVG(percentage) AS avg_pct
       FROM exam_attempts
       WHERE user_id = ? AND status = 'completed'`
    )
      .bind(user.id)
      .first<{ completed_attempts: number; total_qs: number; avg_pct: number | null }>(),
  ]);

  const entByExam = new Map<string, string>();
  for (const ent of entRes.results) {
    if (!entByExam.has(ent.exam_id)) entByExam.set(ent.exam_id, ent.expires_at);
  }

  const exams = (examsRes.results as Array<Record<string, unknown>>).map((r) => {
    const id = String(r.id);
    const hasAccess = user.role === 'admin' || entByExam.has(id);
    return {
      id,
      slug: String(r.slug),
      locale: (r.locale === 'fr' ? 'fr' : 'en') as 'en' | 'fr',
      title: String(r.title),
      shortTitle: String(r.short_title),
      agency: String(r.agency),
      province: String(r.province),
      description: String(r.description),
      priceCents: Number(r.price_cents),
      accessDays: Number(r.access_days),
      officialQuestionCount: Number(r.official_question_count),
      officialDurationMinutes: Number(r.official_duration_minutes),
      seededQuestionCount: Number(r.seeded_count ?? 0),
      durationSeconds: Number(r.duration_seconds),
      passThresholdPct: Number(r.pass_threshold_pct),
      competencyMinPct: r.competency_min_pct === null ? null : Number(r.competency_min_pct),
      negativeMarkingPenalty: Number(r.negative_marking_penalty),
      retakeWaitLabel: String(r.retake_wait_label),
      highlights: JSON.parse(String(r.highlights_json || '[]')) as string[],
      isFeatured: Number(r.is_featured) === 1,
      publishedVersion: Number(r.published_version),
      isPublished: Number(r.is_published) === 1,
      hasAccess,
      accessExpiresAt: entByExam.get(id) ?? null,
    };
  });

  return c.json({
    user,
    exams,
    entitlements: entRes.results.map((e) => ({
      examId: e.exam_id,
      examSlug: e.exam_slug,
      examTitle: e.exam_title,
      expiresAt: e.expires_at,
      status: e.status,
    })),
    recentAttempts: attemptsRes.results.map((a) => ({
      id: a.id,
      examId: a.exam_id,
      examSlug: a.exam_slug,
      examTitle: a.exam_title,
      mode: a.mode,
      status: a.status,
      rawScore: a.raw_score,
      maxScore: a.max_score,
      percentage: a.percentage,
      passed: a.passed === 1,
      avgSecondsPerQ: a.avg_seconds_per_q,
      startedAt: a.started_at,
      completedAt: a.completed_at,
    })),
    dueFsrsCount: fsrsRes?.due_count ?? 0,
    overallReadinessPct:
      statsRes?.avg_pct !== null && statsRes?.avg_pct !== undefined
        ? Math.round(statsRes.avg_pct * 10) / 10
        : null,
    totalQuestionsPracticed: statsRes?.total_qs ?? 0,
    averageAccuracyPct:
      statsRes?.avg_pct !== null && statsRes?.avg_pct !== undefined
        ? Math.round(statsRes.avg_pct * 10) / 10
        : null,
  });
});
