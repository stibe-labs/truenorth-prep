import { Hono } from 'hono';
import { type RawExamRow, getCompiledExam, getFreeDemoPack, mapExamRow } from '../lib/cache';
import { evaluateExamSubmission } from '../lib/scoring';
import { type AuthVariables, checkRateLimit, getClientIp } from '../lib/security';
import { demoSubmitSchema } from '../lib/validation';

export const examRoutes = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

/** Public exam catalog — zero sensitive fields, adds user entitlement status if signed in */
examRoutes.get('/', async (c) => {
  const user = c.get('user');

  const examsRes = await c.env.DB.prepare(
    `SELECT e.id, e.slug, e.locale, e.title, e.short_title, e.agency, e.province, e.description,
            e.price_cents, e.access_days, e.official_question_count, e.official_duration_minutes,
            e.duration_seconds, e.pass_threshold_pct, e.competency_min_pct, e.negative_marking_penalty,
            e.retake_wait_label, e.highlights_json, e.is_featured, e.published_version, e.is_published,
            (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id AND q.is_active = 1) AS seeded_count
     FROM exams e
     WHERE e.is_published = 1
     ORDER BY e.is_featured DESC, e.slug ASC`
  ).all<RawExamRow>();

  const entByExam = new Map<string, string>();
  if (user) {
    const entRes = await c.env.DB.prepare(
      `SELECT exam_id, expires_at FROM entitlements
       WHERE user_id = ? AND status = 'active' AND expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
    )
      .bind(user.id)
      .all<{ exam_id: string; expires_at: string }>();
    for (const row of entRes.results) {
      entByExam.set(row.exam_id, row.expires_at);
    }
  }

  const exams = examsRes.results.map((row) => {
    const dto = mapExamRow(row);
    return {
      ...dto,
      hasAccess: user ? user.role === 'admin' || entByExam.has(dto.id) : false,
      accessExpiresAt: entByExam.get(dto.id) ?? null,
    };
  });

  return c.json({ exams });
});

/** Free Interactive 5-Question Demo (includes Live Locked Timed Visual Memory Test!) */
examRoutes.get('/demo/pack', async (c) => {
  const demo = await getFreeDemoPack(c.env);
  if (!demo) {
    return c.json({ error: 'Demo pack temporarily unavailable' }, 503);
  }
  return c.json({ pack: demo.publicPack });
});

/** Grades the Free Interactive Demo in <5ms from KV keys (zero D1 writes!) */
examRoutes.post('/demo/submit', async (c) => {
  const ip = getClientIp(c);
  const rl = await checkRateLimit(c.env, `demo:${ip}`, 30, 600);
  if (!rl.allowed) {
    return c.json({ error: 'Rate limit exceeded for free demo. Please try again shortly.' }, 429);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = demoSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid submission payload.' }, 400);
  }

  const demo = await getFreeDemoPack(c.env);
  if (!demo) {
    return c.json({ error: 'Demo pack unavailable.' }, 503);
  }

  const { analytics } = evaluateExamSubmission({
    attemptId: `demo_${Date.now()}`,
    mode: 'demo',
    serverKeys: demo.serverKeys,
    submittedAnswers: parsed.data.answers,
    negativeMarkingEnabled: false,
  });

  return c.json({ analytics });
});

/** Public Exam Landing Page Metadata (sections overview without leaking paid questions) */
examRoutes.get('/:slug', async (c) => {
  const slug = c.req.param('slug');
  const compiled = await getCompiledExam(c.env, slug);
  if (!compiled || !compiled.publicPack.exam.isPublished) {
    return c.json({ error: 'Exam not found.' }, 404);
  }

  const user = c.get('user');
  let hasAccess = false;
  let accessExpiresAt: string | null = null;
  if (user) {
    if (user.role === 'admin') {
      hasAccess = true;
    } else {
      const ent = await c.env.DB.prepare(
        `SELECT expires_at FROM entitlements
         WHERE user_id = ? AND exam_id = ? AND status = 'active'
           AND expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         ORDER BY expires_at DESC LIMIT 1`
      )
        .bind(user.id, compiled.publicPack.exam.id)
        .first<{ expires_at: string }>();
      if (ent) {
        hasAccess = true;
        accessExpiresAt = ent.expires_at;
      }
    }
  }

  return c.json({
    exam: { ...compiled.publicPack.exam, hasAccess, accessExpiresAt },
    sectionBlueprints: compiled.publicPack.sections.map((s) => ({
      id: s.id,
      title: s.title,
      competencyKey: s.competencyKey,
      sectionType: s.sectionType,
      instructions: s.instructions,
      durationSeconds: s.durationSeconds,
      studySeconds: s.studySeconds,
      questionCount: s.questions.length,
    })),
  });
});
