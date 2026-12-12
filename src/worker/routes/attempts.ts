import { Hono } from 'hono';
import type { AttemptAnalyticsDTO, AttemptCheckpointDTO, PublicExamPackDTO } from '../../shared/types';
import { getCompiledExam } from '../lib/cache';
import { generateId } from '../lib/crypto';
import { computeNextFsrsState, evaluateExamSubmission } from '../lib/scoring';
import { type AuthVariables, logSecurityEvent, requireAuth } from '../lib/security';
import {
  checkpointSchema,
  practiceCheckSchema,
  startAttemptSchema,
  submitAttemptSchema,
} from '../lib/validation';

export const attemptRoutes = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

attemptRoutes.use('*', requireAuth);

async function userHasExamAccess(env: Env, userId: string, role: string, examId: string): Promise<boolean> {
  if (role === 'admin') return true;
  const ent = await env.DB.prepare(
    `SELECT id FROM entitlements
     WHERE user_id = ? AND exam_id = ? AND status = 'active'
       AND expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     LIMIT 1`
  )
    .bind(userId, examId)
    .first<{ id: string }>();
  return Boolean(ent);
}

/** Start a Paid Exam Simulator, Guided Practice, or FSRS Weak-Spot Retrainer attempt */
attemptRoutes.post('/start', async (c) => {
  const user = c.get('user')!;
  const body = await c.req.json().catch(() => null);
  const parsed = startAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid start attempt payload' }, 400);
  }

  const { examSlug, mode, sectionId, autoAdvanceSeconds, negativeMarkingEnabled } = parsed.data;
  const compiled = await getCompiledExam(c.env, examSlug);
  if (!compiled) {
    return c.json({ error: 'Exam not found.' }, 404);
  }

  const allowed = await userHasExamAccess(c.env, user.id, user.role, compiled.publicPack.exam.id);
  if (!allowed) {
    logSecurityEvent(c, 'ENTITLEMENT_DENIED', user.id, { examSlug });
    return c.json({ error: 'You have not unlocked this exam package yet.' }, 403);
  }

  let packToServe: PublicExamPackDTO = compiled.publicPack;
  const useNegMarking =
    typeof negativeMarkingEnabled === 'boolean'
      ? negativeMarkingEnabled
      : mode === 'exam' && compiled.publicPack.exam.negativeMarkingPenalty > 0;

  // Optional Single-Competency / Section Targeted Drill
  if (sectionId) {
    const matchedSection = compiled.publicPack.sections.filter((s) => s.id === sectionId);
    if (matchedSection.length > 0) {
      packToServe = {
        ...compiled.publicPack,
        sections: matchedSection,
      };
    }
  }

  // Smart Weak-Area / FSRS Retrainer filters down to due or previously missed questions
  if (mode === 'weak_drill') {
    const dueRes = await c.env.DB.prepare(
      `SELECT question_id FROM fsrs_cards
       WHERE user_id = ? AND exam_id = ?
       ORDER BY due_at ASC, lapses DESC
       LIMIT 15`
    )
      .bind(user.id, compiled.publicPack.exam.id)
      .all<{ question_id: string }>();

    const dueIds = new Set(dueRes.results.map((r) => r.question_id));
    if (dueIds.size > 0) {
      const filteredSections = compiled.publicPack.sections
        .map((sec) => ({
          ...sec,
          questions: sec.questions.filter((q) => dueIds.has(q.id)),
        }))
        .filter((sec) => sec.questions.length > 0);
      if (filteredSections.length > 0) {
        packToServe = {
          ...compiled.publicPack,
          sections: filteredSections,
        };
      }
    }
  }

  const totalQuestions = packToServe.sections.reduce((acc, s) => acc + s.questions.length, 0);
  const attemptId = generateId('att');
  const now = Date.now();
  // Authoritative server deadline with generous grace window for practice mode
  const limitSec =
    mode === 'practice'
      ? Math.max(7200, compiled.publicPack.exam.durationSeconds * 4)
      : compiled.publicPack.exam.durationSeconds + 120;
  const startedAtIso = new Date(now).toISOString();
  const expiresAtIso = new Date(now + limitSec * 1000).toISOString();

  await c.env.DB.prepare(
    `INSERT INTO exam_attempts
      (id, user_id, exam_id, mode, auto_advance_seconds, negative_marking_enabled, status, started_at, expires_at, max_score)
     VALUES (?, ?, ?, ?, ?, ?, 'in_progress', ?, ?, ?)`
  )
    .bind(
      attemptId,
      user.id,
      compiled.publicPack.exam.id,
      mode,
      autoAdvanceSeconds ?? null,
      useNegMarking ? 1 : 0,
      startedAtIso,
      expiresAtIso,
      totalQuestions
    )
    .run();

  return c.json(
    {
      attempt: {
        id: attemptId,
        mode,
        autoAdvanceSeconds: autoAdvanceSeconds ?? null,
        negativeMarkingEnabled: useNegMarking,
        startedAt: startedAtIso,
        expiresAt: expiresAtIso,
      },
      pack: packToServe,
    },
    201
  );
});

/** Resume an active in-progress attempt with its saved D1 checkpoint */
attemptRoutes.get('/:id/resume', async (c) => {
  const user = c.get('user')!;
  const attemptId = c.req.param('id');

  const row = await c.env.DB.prepare(
    `SELECT a.id, a.exam_id, a.mode, a.auto_advance_seconds, a.negative_marking_enabled,
            a.status, a.started_at, a.expires_at, a.checkpoint_json, e.slug AS exam_slug
     FROM exam_attempts a
     INNER JOIN exams e ON e.id = a.exam_id
     WHERE a.id = ? AND a.user_id = ? AND a.status = 'in_progress'
     LIMIT 1`
  )
    .bind(attemptId, user.id)
    .first<{
      id: string;
      exam_id: string;
      mode: 'exam' | 'practice' | 'weak_drill';
      auto_advance_seconds: number | null;
      negative_marking_enabled: number;
      status: string;
      started_at: string;
      expires_at: string;
      checkpoint_json: string | null;
      exam_slug: string;
    }>();

  if (!row) {
    return c.json({ error: 'Active in-progress attempt not found.' }, 404);
  }

  const compiled = await getCompiledExam(c.env, row.exam_slug);
  if (!compiled) {
    return c.json({ error: 'Exam pack unavailable.' }, 500);
  }

  let checkpoint: AttemptCheckpointDTO | null = null;
  if (row.checkpoint_json) {
    try {
      checkpoint = JSON.parse(row.checkpoint_json) as AttemptCheckpointDTO;
    } catch {
      checkpoint = null;
    }
  }

  return c.json({
    attempt: {
      id: row.id,
      mode: row.mode,
      autoAdvanceSeconds: row.auto_advance_seconds,
      negativeMarkingEnabled: row.negative_marking_enabled === 1,
      startedAt: row.started_at,
      expiresAt: row.expires_at,
    },
    checkpoint,
    pack: compiled.publicPack,
  });
});

/** Save refresh-safe progress checkpoint */
attemptRoutes.patch('/:id/checkpoint', async (c) => {
  const user = c.get('user')!;
  const attemptId = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const parsed = checkpointSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid checkpoint payload.' }, 400);
  }

  const res = await c.env.DB.prepare(
    `UPDATE exam_attempts
     SET checkpoint_json = ?
     WHERE id = ? AND user_id = ? AND status = 'in_progress'`
  )
    .bind(JSON.stringify(parsed.data), attemptId, user.id)
    .run();

  if ((res.meta?.changes ?? 0) === 0) {
    return c.json({ error: 'Active attempt not found.' }, 404);
  }
  return c.json({ ok: true });
});

/** Practice Mode JIT Answer Check — reveals rationale for ONLY the locked question (never dumps full bank!) */
attemptRoutes.post('/:id/check-question', async (c) => {
  const user = c.get('user')!;
  const attemptId = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const parsed = practiceCheckSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid check request.' }, 400);
  }

  const attempt = await c.env.DB.prepare(
    `SELECT a.id, a.mode, e.slug AS exam_slug
     FROM exam_attempts a
     INNER JOIN exams e ON e.id = a.exam_id
     WHERE a.id = ? AND a.user_id = ? AND a.status = 'in_progress'
     LIMIT 1`
  )
    .bind(attemptId, user.id)
    .first<{ id: string; mode: string; exam_slug: string }>();

  if (!attempt) return c.json({ error: 'Active attempt not found.' }, 404);
  if (attempt.mode !== 'practice' && attempt.mode !== 'weak_drill') {
    return c.json({ error: 'Instant answer explanations are disabled in Real Exam Simulator mode.' }, 403);
  }

  const compiled = await getCompiledExam(c.env, attempt.exam_slug);
  const key = compiled?.serverKeys.keysById[parsed.data.questionId];
  if (!key) return c.json({ error: 'Question not found.' }, 404);

  let isCorrect = false;
  if (key.questionType === 'likert') {
    isCorrect = Math.abs(Number(key.correctAnswer) - Number(parsed.data.selectedAnswer)) <= 1;
  } else {
    isCorrect = parsed.data.selectedAnswer === key.correctAnswer;
  }

  return c.json({
    questionId: key.questionId,
    isCorrect,
    correctAnswer: key.correctAnswer,
    explanation: key.explanation,
    distractorRationales: key.distractorRationales,
  });
});

/** Finalize & Grade Attempt in <5ms from KV keys + Single Atomic D1 Batch + FSRS Update */
attemptRoutes.post('/:id/submit', async (c) => {
  const user = c.get('user')!;
  const attemptId = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const parsed = submitAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid exam submission.' }, 400);
  }

  const attempt = await c.env.DB.prepare(
    `SELECT a.id, a.exam_id, a.mode, a.negative_marking_enabled, a.status, a.analytics_json, e.slug AS exam_slug
     FROM exam_attempts a
     INNER JOIN exams e ON e.id = a.exam_id
     WHERE a.id = ? AND a.user_id = ?
     LIMIT 1`
  )
    .bind(attemptId, user.id)
    .first<{
      id: string;
      exam_id: string;
      mode: 'exam' | 'practice' | 'weak_drill' | 'demo';
      negative_marking_enabled: number;
      status: string;
      analytics_json: string | null;
      exam_slug: string;
    }>();

  if (!attempt) return c.json({ error: 'Attempt not found.' }, 404);
  if (attempt.status === 'completed' && attempt.analytics_json) {
    // Idempotent double-submit return
    return c.json({ analytics: JSON.parse(attempt.analytics_json) as AttemptAnalyticsDTO });
  }

  const compiled = await getCompiledExam(c.env, attempt.exam_slug);
  if (!compiled) return c.json({ error: 'Exam configuration unavailable.' }, 500);

  const questionIdsOverride =
    parsed.data.answers.length > 0 && parsed.data.answers.length < compiled.serverKeys.orderedQuestionIds.length
      ? parsed.data.answers.map((a) => a.questionId).filter((id) => Boolean(compiled.serverKeys.keysById[id]))
      : undefined;

  const { analytics, gradedAnswers } = evaluateExamSubmission({
    attemptId,
    mode: attempt.mode,
    serverKeys: compiled.serverKeys,
    submittedAnswers: parsed.data.answers,
    negativeMarkingEnabled: attempt.negative_marking_enabled === 1,
    totalElapsedSeconds: parsed.data.totalElapsedSeconds,
    questionIdsOverride,
  });

  // Load existing FSRS states in one single batch query (Zero N+1!)
  const existingFsrs = await c.env.DB.prepare(
    `SELECT question_id, stability, difficulty, reps, lapses
     FROM fsrs_cards
     WHERE user_id = ? AND exam_id = ?`
  )
    .bind(user.id, attempt.exam_id)
    .all<{
      question_id: string;
      stability: number;
      difficulty: number;
      reps: number;
      lapses: number;
    }>();

  const fsrsMap = new Map(existingFsrs.results.map((r) => [r.question_id, r]));
  const nowIso = analytics.completedAt;

  // Single atomic D1 batch for attempt update + all answer rows + FSRS card upserts
  const batchStatements: D1PreparedStatement[] = [
    c.env.DB.prepare(
      `UPDATE exam_attempts
       SET status = 'completed',
           completed_at = ?,
           raw_score = ?,
           adjusted_score = ?,
           max_score = ?,
           percentage = ?,
           passed = ?,
           avg_seconds_per_q = ?,
           analytics_json = ?
       WHERE id = ? AND user_id = ?`
    ).bind(
      nowIso,
      analytics.rawScore,
      analytics.adjustedScore,
      analytics.maxScore,
      analytics.percentage,
      analytics.passed ? 1 : 0,
      analytics.pacing.avgSecondsPerQuestion,
      JSON.stringify(analytics),
      attemptId,
      user.id
    ),
  ];

  for (const ga of gradedAnswers) {
    batchStatements.push(
      c.env.DB.prepare(
        `INSERT INTO attempt_answers
          (id, attempt_id, question_id, selected_answer, is_correct, is_skipped, is_flagged, time_spent_ms, error_category)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        generateId('ans'),
        attemptId,
        ga.questionId,
        ga.selectedAnswer,
        ga.isCorrect ? 1 : 0,
        ga.isSkipped ? 1 : 0,
        ga.isFlagged ? 1 : 0,
        ga.timeSpentMs,
        ga.errorCategory
      )
    );

    const prev = fsrsMap.get(ga.questionId);
    const nextFsrs = computeNextFsrsState({
      prevStability: prev?.stability ?? 1.0,
      prevDifficulty: prev?.difficulty ?? 5.0,
      prevReps: prev?.reps ?? 0,
      prevLapses: prev?.lapses ?? 0,
      isCorrect: ga.isCorrect,
      wasSlow: ga.errorCategory === 'time_trap',
    });

    batchStatements.push(
      c.env.DB.prepare(
        `INSERT INTO fsrs_cards
          (id, user_id, exam_id, question_id, competency_tag, stability, difficulty, reps, lapses, due_at, last_reviewed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, question_id) DO UPDATE SET
           stability = excluded.stability,
           difficulty = excluded.difficulty,
           reps = excluded.reps,
           lapses = excluded.lapses,
           due_at = excluded.due_at,
           last_reviewed_at = excluded.last_reviewed_at`
      ).bind(
        generateId('fsrs'),
        user.id,
        attempt.exam_id,
        ga.questionId,
        ga.competencyTag,
        nextFsrs.stability,
        nextFsrs.difficulty,
        nextFsrs.reps,
        nextFsrs.lapses,
        nextFsrs.dueAtIso,
        nowIso
      )
    );
  }

  await c.env.DB.batch(batchStatements);
  return c.json({ analytics });
});

/** Retrieve completed 6-Layer Diagnostic Scorecard (strictly scoped to owner — BOLA protected!) */
attemptRoutes.get('/:id/report', async (c) => {
  const user = c.get('user')!;
  const attemptId = c.req.param('id');

  const row = await c.env.DB.prepare(
    `SELECT analytics_json FROM exam_attempts
     WHERE id = ? AND user_id = ? AND status = 'completed'
     LIMIT 1`
  )
    .bind(attemptId, user.id)
    .first<{ analytics_json: string | null }>();

  if (!row || !row.analytics_json) {
    return c.json({ error: 'Score report not found.' }, 404);
  }

  return c.json({ analytics: JSON.parse(row.analytics_json) as AttemptAnalyticsDTO });
});
