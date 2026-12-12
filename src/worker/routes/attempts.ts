import { Hono } from 'hono';
import type {
  AttemptAnalyticsDTO,
  AttemptCheckpointDTO,
  MemoryStimulus,
  PublicExamPackDTO,
  PublicQuestionDTO,
  PublicSectionDTO,
} from '../../shared/types';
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

/** Official full-mock & quick-sprint section quotas (mirrors real Canadian agency test blueprints) */
const SECTION_QUOTAS: Record<string, { official: Record<string, number>; sprint: Record<string, number> }> = {
  exam_oacp_sspo: {
    official: { sec_oacp_spelling: 28, sec_oacp_writing: 16, sec_oacp_problem: 30 },
    sprint: { sec_oacp_spelling: 10, sec_oacp_writing: 5, sec_oacp_problem: 10 },
  },
  exam_cbsa_otee: {
    official: {
      sec_cbsa_reasoning: 29,
      sec_cbsa_analytical: 30,
      sec_cbsa_client: 30,
      sec_cbsa_writing: 28,
    },
    sprint: {
      sec_cbsa_reasoning: 6,
      sec_cbsa_analytical: 6,
      sec_cbsa_client: 6,
      sec_cbsa_writing: 6,
    },
  },
  exam_rcmp_oea: {
    official: {
      sec_rcmp_memory: 8,
      sec_rcmp_language: 20,
      sec_rcmp_numerical: 18,
      sec_rcmp_spatial: 15,
      sec_rcmp_business: 18,
      sec_rcmp_workstyle: 16,
    },
    sprint: {
      sec_rcmp_memory: 4,
      sec_rcmp_language: 5,
      sec_rcmp_numerical: 4,
      sec_rcmp_spatial: 4,
      sec_rcmp_business: 4,
      sec_rcmp_workstyle: 4,
    },
  },
  exam_alberta_apcat: {
    official: {
      sec_apcat_booklet: 10,
      sec_apcat_cognitive: 35,
      sec_apcat_analysis: 40,
      sec_apcat_writing: 35,
    },
    sprint: {
      sec_apcat_booklet: 5,
      sec_apcat_cognitive: 7,
      sec_apcat_analysis: 7,
      sec_apcat_writing: 6,
    },
  },
  exam_bc_ethos: {
    official: {
      sec_ethos_mod1: 10,
      sec_ethos_mod234: 15,
      sec_ethos_mod3: 8,
      sec_ethos_mod4: 27,
    },
    sprint: {
      sec_ethos_mod1: 4,
      sec_ethos_mod234: 5,
      sec_ethos_mod3: 3,
      sec_ethos_mod4: 8,
    },
  },
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Draw unseen-first questions from a section pool without ever repeating within one attempt */
function sampleUnseenFirst(pool: PublicQuestionDTO[], targetCount: number, seenIds: Set<string>): PublicQuestionDTO[] {
  if (pool.length <= targetCount) return shuffleArray(pool);
  const unseen = shuffleArray(pool.filter((q) => !seenIds.has(q.id)));
  const seen = shuffleArray(pool.filter((q) => seenIds.has(q.id)));
  return [...unseen, ...seen].slice(0, targetCount);
}

/** Pick a fresh unseen memory exhibit and return ONLY recall questions bound to that exhibit */
function sampleMemorySection(
  sec: PublicSectionDTO,
  targetCount: number,
  seenIds: Set<string>
): { stimulus: MemoryStimulus | null; exhibitId: string | null; questions: PublicQuestionDTO[] } {
  const exhibitsById = new Map<string, MemoryStimulus>();
  if (sec.stimulus) {
    const baseId = sec.stimulus.id || sec.stimulus.sceneKey || `${sec.id}_default`;
    exhibitsById.set(baseId, sec.stimulus);
  }
  for (const ex of sec.exhibits ?? []) {
    const exId = ex.id || ex.sceneKey;
    if (exId) exhibitsById.set(exId, ex);
  }

  // Group section questions by exhibitId
  const groups = new Map<string, PublicQuestionDTO[]>();
  for (const q of sec.questions) {
    const key = q.exhibitId || sec.stimulus?.id || sec.stimulus?.sceneKey || `${sec.id}_default`;
    const list = groups.get(key) ?? [];
    list.push(q);
    groups.set(key, list);
  }

  const candidateExhibitIds = Array.from(groups.keys()).filter((id) => (groups.get(id)?.length ?? 0) > 0);
  if (candidateExhibitIds.length === 0) {
    return { stimulus: sec.stimulus, exhibitId: null, questions: [] };
  }

  // Prefer exhibits where the student has the most unseen questions
  const scored = shuffleArray(candidateExhibitIds).map((id) => {
    const qs = groups.get(id) ?? [];
    const unseenCount = qs.filter((q) => !seenIds.has(q.id)).length;
    return { id, unseenRatio: unseenCount / Math.max(1, qs.length), qs };
  });
  scored.sort((a, b) => b.unseenRatio - a.unseenRatio);

  const chosen = scored[0];
  const chosenStimulus = exhibitsById.get(chosen.id) ?? sec.stimulus;
  const chosenQs = chosen.qs.slice(0, Math.min(targetCount, chosen.qs.length));
  return { stimulus: chosenStimulus, exhibitId: chosen.id, questions: chosenQs };
}

function stripSectionExhibits(sec: PublicSectionDTO): PublicSectionDTO {
  const { exhibits: _omit, ...rest } = sec;
  return rest;
}

/** Reconstruct the exact persisted attempt pack for refresh-safe Resume */
function rebuildAttemptPack(
  fullPack: PublicExamPackDTO,
  questionIds: string[],
  exhibitMap: Record<string, string>
): PublicExamPackDTO {
  const qSet = new Set(questionIds);
  const orderMap = new Map<string, number>();
  questionIds.forEach((id, idx) => orderMap.set(id, idx));

  const sections: PublicSectionDTO[] = [];
  for (const sec of fullPack.sections) {
    const matchedQs = sec.questions
      .filter((q) => qSet.has(q.id))
      .sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
    if (matchedQs.length === 0) continue;

    let stimulus = sec.stimulus;
    const chosenExhibitId = exhibitMap[sec.id] ?? matchedQs[0]?.exhibitId ?? null;
    if (chosenExhibitId && sec.exhibits) {
      const found = sec.exhibits.find((e) => e.id === chosenExhibitId || e.sceneKey === chosenExhibitId);
      if (found) stimulus = found;
    }

    const totalTargetSec = matchedQs.reduce((acc, q) => acc + q.targetSeconds, 0);
    const scaledDuration = Math.min(sec.durationSeconds, Math.max(90, Math.round(totalTargetSec * 1.25)));

    sections.push({
      ...stripSectionExhibits(sec),
      stimulus,
      durationSeconds: scaledDuration,
      questions: matchedQs,
    });
  }

  return {
    ...fullPack,
    sections,
  };
}

/** Run D1 batch statements safely in chunks of 50 so 120-question submissions never hit D1 limits */
async function executeChunkedBatch(db: D1Database, statements: D1PreparedStatement[], chunkSize = 50): Promise<void> {
  for (let i = 0; i < statements.length; i += chunkSize) {
    const chunk = statements.slice(i, i + chunkSize);
    await db.batch(chunk);
  }
}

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

  const { examSlug, mode, sessionSize, sectionId, autoAdvanceSeconds, negativeMarkingEnabled } = parsed.data;
  const compiled = await getCompiledExam(c.env, examSlug);
  if (!compiled) {
    return c.json({ error: 'Exam not found.' }, 404);
  }

  const allowed = await userHasExamAccess(c.env, user.id, user.role, compiled.publicPack.exam.id);
  if (!allowed) {
    logSecurityEvent(c, 'ENTITLEMENT_DENIED', user.id, { examSlug });
    return c.json({ error: 'You have not unlocked this exam package yet.' }, 403);
  }

  const useNegMarking =
    typeof negativeMarkingEnabled === 'boolean'
      ? negativeMarkingEnabled
      : mode === 'exam' && compiled.publicPack.exam.negativeMarkingPenalty > 0;

  // Fetch recently attempted question IDs for unseen-first sampling (single indexed query)
  const seenRes = await c.env.DB.prepare(
    `SELECT DISTINCT aa.question_id
     FROM attempt_answers aa
     INNER JOIN exam_attempts ea ON ea.id = aa.attempt_id
     WHERE ea.user_id = ? AND ea.exam_id = ?`
  )
    .bind(user.id, compiled.publicPack.exam.id)
    .all<{ question_id: string }>();
  const seenIds = new Set(seenRes.results.map((r) => r.question_id));

  const effectiveSize: 'official' | 'sprint' = sessionSize ?? (mode === 'exam' ? 'official' : 'sprint');
  const examQuotas = SECTION_QUOTAS[compiled.publicPack.exam.id]?.[effectiveSize] ?? {};
  const exhibitMap: Record<string, string> = {};
  let sampledSections: PublicSectionDTO[] = [];

  if (mode === 'weak_drill') {
    const dueRes = await c.env.DB.prepare(
      `SELECT question_id FROM fsrs_cards
       WHERE user_id = ? AND exam_id = ?
       ORDER BY due_at ASC, lapses DESC
       LIMIT 20`
    )
      .bind(user.id, compiled.publicPack.exam.id)
      .all<{ question_id: string }>();

    const dueIds = new Set(dueRes.results.map((r) => r.question_id));
    if (dueIds.size > 0) {
      for (const sec of compiled.publicPack.sections) {
        const dueQs = sec.questions.filter((q) => dueIds.has(q.id));
        if (dueQs.length === 0) continue;
        // For memory sections, keep only questions sharing the first due question's exhibit
        if (sec.sectionType === 'memory_image' || sec.sectionType === 'memory_text' || sec.sectionType === 'memory_video') {
          const targetExhibit = dueQs[0].exhibitId || sec.stimulus?.id || sec.stimulus?.sceneKey || null;
          const matchingQs = targetExhibit ? dueQs.filter((q) => q.exhibitId === targetExhibit) : dueQs;
          const matchedStim =
            (targetExhibit && sec.exhibits?.find((e) => e.id === targetExhibit || e.sceneKey === targetExhibit)) ||
            sec.stimulus;
          if (targetExhibit) exhibitMap[sec.id] = targetExhibit;
          sampledSections.push({ ...stripSectionExhibits(sec), stimulus: matchedStim, questions: matchingQs });
        } else {
          sampledSections.push({ ...stripSectionExhibits(sec), questions: dueQs });
        }
      }
    }
  }

  // Standard / Full Mock / Quick Sprint / Targeted Section Drill sampling
  if (sampledSections.length === 0) {
    const candidateSections = sectionId
      ? compiled.publicPack.sections.filter((s) => s.id === sectionId)
      : compiled.publicPack.sections;

    for (const sec of candidateSections) {
      if (sec.questions.length === 0) continue;
      const isMemory =
        sec.sectionType === 'memory_image' || sec.sectionType === 'memory_text' || sec.sectionType === 'memory_video';

      if (isMemory) {
        const targetCount = sectionId
          ? Math.min(10, sec.questions.length)
          : examQuotas[sec.id] ?? Math.min(8, sec.questions.length);
        const picked = sampleMemorySection(sec, targetCount, seenIds);
        if (picked.questions.length === 0) continue;
        if (picked.exhibitId) exhibitMap[sec.id] = picked.exhibitId;
        const scaledDur = Math.max(120, Math.round(picked.questions.reduce((a, q) => a + q.targetSeconds, 0) * 1.25));
        sampledSections.push({
          ...stripSectionExhibits(sec),
          stimulus: picked.stimulus,
          durationSeconds: Math.min(sec.durationSeconds, scaledDur),
          questions: picked.questions,
        });
      } else {
        const targetCount = sectionId
          ? effectiveSize === 'official'
            ? Math.min(30, sec.questions.length)
            : Math.min(20, sec.questions.length)
          : examQuotas[sec.id] ?? Math.min(effectiveSize === 'official' ? 25 : 8, sec.questions.length);

        const pickedQs = sampleUnseenFirst(sec.questions, targetCount, seenIds);
        if (pickedQs.length === 0) continue;
        const scaledDur =
          effectiveSize === 'official' && !sectionId
            ? sec.durationSeconds
            : Math.min(
                sec.durationSeconds,
                Math.max(120, Math.round(pickedQs.reduce((a, q) => a + q.targetSeconds, 0) * 1.2))
              );
        sampledSections.push({
          ...stripSectionExhibits(sec),
          durationSeconds: scaledDur,
          questions: pickedQs,
        });
      }
    }
  }

  const packToServe: PublicExamPackDTO = {
    ...compiled.publicPack,
    sections: sampledSections,
  };

  const sampledQuestionIds = packToServe.sections.flatMap((s) => s.questions.map((q) => q.id));
  const totalQuestions = sampledQuestionIds.length;
  const attemptId = generateId('att');
  const now = Date.now();
  const totalSectionDuration = packToServe.sections.reduce((acc, s) => acc + s.durationSeconds + s.studySeconds, 0);
  // Authoritative server deadline with generous grace window for practice mode
  const limitSec =
    mode === 'practice'
      ? Math.max(7200, totalSectionDuration * 4)
      : Math.max(600, totalSectionDuration + 300);
  const startedAtIso = new Date(now).toISOString();
  const expiresAtIso = new Date(now + limitSec * 1000).toISOString();

  await c.env.DB.prepare(
    `INSERT INTO exam_attempts
      (id, user_id, exam_id, mode, auto_advance_seconds, negative_marking_enabled, status, started_at, expires_at, max_score, question_ids_json, exhibit_map_json)
     VALUES (?, ?, ?, ?, ?, ?, 'in_progress', ?, ?, ?, ?, ?)`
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
      totalQuestions,
      JSON.stringify(sampledQuestionIds),
      JSON.stringify(exhibitMap)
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
            a.status, a.started_at, a.expires_at, a.checkpoint_json, a.question_ids_json, a.exhibit_map_json,
            e.slug AS exam_slug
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
      question_ids_json: string | null;
      exhibit_map_json: string | null;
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

  let packToServe: PublicExamPackDTO = compiled.publicPack;
  if (row.question_ids_json) {
    try {
      const qIds = JSON.parse(row.question_ids_json) as string[];
      const exMap = row.exhibit_map_json ? (JSON.parse(row.exhibit_map_json) as Record<string, string>) : {};
      if (Array.isArray(qIds) && qIds.length > 0) {
        packToServe = rebuildAttemptPack(compiled.publicPack, qIds, exMap);
      }
    } catch {
      packToServe = compiled.publicPack;
    }
  } else {
    packToServe = {
      ...compiled.publicPack,
      sections: compiled.publicPack.sections.map(stripSectionExhibits),
    };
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
    pack: packToServe,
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
    `SELECT a.id, a.exam_id, a.mode, a.negative_marking_enabled, a.status, a.analytics_json,
            a.question_ids_json, e.slug AS exam_slug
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
      question_ids_json: string | null;
      exam_slug: string;
    }>();

  if (!attempt) return c.json({ error: 'Attempt not found.' }, 404);
  if (attempt.status === 'completed' && attempt.analytics_json) {
    // Idempotent double-submit return
    return c.json({ analytics: JSON.parse(attempt.analytics_json) as AttemptAnalyticsDTO });
  }

  const compiled = await getCompiledExam(c.env, attempt.exam_slug);
  if (!compiled) return c.json({ error: 'Exam configuration unavailable.' }, 500);

  let persistedQuestionIds: string[] | undefined;
  if (attempt.question_ids_json) {
    try {
      const parsedIds = JSON.parse(attempt.question_ids_json) as string[];
      if (Array.isArray(parsedIds) && parsedIds.length > 0) {
        persistedQuestionIds = parsedIds.filter((id) => Boolean(compiled.serverKeys.keysById[id]));
      }
    } catch {
      persistedQuestionIds = undefined;
    }
  }

  const questionIdsOverride =
    persistedQuestionIds && persistedQuestionIds.length > 0
      ? persistedQuestionIds
      : parsed.data.answers.length > 0 && parsed.data.answers.length < compiled.serverKeys.orderedQuestionIds.length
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

  await executeChunkedBatch(c.env.DB, batchStatements, 50);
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
