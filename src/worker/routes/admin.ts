import { Hono } from 'hono';
import { getCompiledExam } from '../lib/cache';
import { generateId } from '../lib/crypto';
import { type AuthVariables, logSecurityEvent, requireAdmin } from '../lib/security';
import { adminBulkQuestionsSchema, adminCreateQuestionSchema, adminUpdateExamSchema } from '../lib/validation';

export const adminRoutes = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

adminRoutes.use('*', requireAdmin);

/** Executive KPI overview + exam catalog for Admin CMS */
adminRoutes.get('/overview', async (c) => {
  const [kpiUsers, kpiOrders, kpiAttempts, examsRes, recentOrdersRes] = await Promise.all([
    c.env.DB.prepare(`SELECT COUNT(*) AS count FROM users WHERE role = 'student'`).first<{ count: number }>(),
    c.env.DB.prepare(
      `SELECT COUNT(*) AS paid_orders, COALESCE(SUM(amount_cents), 0) AS revenue_cents
       FROM orders WHERE status = 'paid'`
    ).first<{ paid_orders: number; revenue_cents: number }>(),
    c.env.DB.prepare(
      `SELECT COUNT(*) AS completed_attempts, AVG(percentage) AS avg_score
       FROM exam_attempts WHERE status = 'completed'`
    ).first<{ completed_attempts: number; avg_score: number | null }>(),
    c.env.DB.prepare(
      `SELECT e.id, e.slug, e.title, e.short_title, e.agency, e.price_cents, e.access_days,
              e.pass_threshold_pct, e.negative_marking_penalty, e.published_version, e.is_published,
              (SELECT COUNT(*) FROM exam_sections s WHERE s.exam_id = e.id) AS section_count,
              (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id AND q.is_active = 1) AS question_count
       FROM exams e
       ORDER BY e.is_featured DESC, e.slug ASC`
    ).all(),
    c.env.DB.prepare(
      `SELECT o.id, u.email AS student_email, o.package_type, e.short_title AS exam_title,
              o.amount_cents, o.tax_cents, o.status, o.created_at
       FROM orders o
       INNER JOIN users u ON u.id = o.user_id
       LEFT JOIN exams e ON e.id = o.exam_id
       ORDER BY o.created_at DESC
       LIMIT 12`
    ).all(),
  ]);

  return c.json({
    kpis: {
      totalStudents: kpiUsers?.count ?? 0,
      paidOrders: kpiOrders?.paid_orders ?? 0,
      grossRevenueCents: kpiOrders?.revenue_cents ?? 0,
      completedAttempts: kpiAttempts?.completed_attempts ?? 0,
      platformAvgScorePct:
        kpiAttempts?.avg_score !== null && kpiAttempts?.avg_score !== undefined
          ? Math.round(kpiAttempts.avg_score * 10) / 10
          : 0,
    },
    exams: examsRes.results,
    recentOrders: recentOrdersRes.results,
  });
});

/** List sections & bounded paginated questions for a chosen exam (Admin only — includes answer keys & rationales) */
adminRoutes.get('/exams/:examId/questions', async (c) => {
  const examId = c.req.param('examId');
  const page = Math.max(1, Number.parseInt(c.req.query('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(10, Number.parseInt(c.req.query('limit') || '50', 10) || 50));
  const sectionFilter = (c.req.query('sectionId') || '').trim();
  const searchQuery = (c.req.query('q') || '').trim();
  const offset = (page - 1) * limit;

  const whereParts = ['exam_id = ?', 'is_active = 1'];
  const bindValues: Array<string | number> = [examId];
  if (sectionFilter) {
    whereParts.push('section_id = ?');
    bindValues.push(sectionFilter);
  }
  if (searchQuery) {
    whereParts.push('(prompt LIKE ? OR competency_tag LIKE ? OR sub_skill_tag LIKE ?)');
    const likePattern = `%${searchQuery}%`;
    bindValues.push(likePattern, likePattern, likePattern);
  }
  const whereClause = whereParts.join(' AND ');

  const [sectionsRes, countRow, questionsRes] = await Promise.all([
    c.env.DB.prepare(
      `SELECT id, title, competency_key, section_type, duration_seconds, study_seconds, sort_order
       FROM exam_sections WHERE exam_id = ? ORDER BY sort_order ASC`
    )
      .bind(examId)
      .all(),
    c.env.DB.prepare(`SELECT COUNT(*) AS total FROM questions WHERE ${whereClause}`)
      .bind(...bindValues)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `SELECT id, section_id, question_type, competency_tag, sub_skill_tag, prompt,
              options_json, correct_answer, explanation, distractor_rationales_json,
              difficulty, target_seconds, sort_order, is_active
       FROM questions
       WHERE ${whereClause}
       ORDER BY sort_order ASC
       LIMIT ? OFFSET ?`
    )
      .bind(...bindValues, limit, offset)
      .all(),
  ]);

  const total = countRow?.total ?? 0;

  return c.json({
    sections: sectionsRes.results,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    questions: questionsRes.results.map((q) => ({
      ...q,
      options: JSON.parse(String(q.options_json || '[]')),
      distractorRationales: JSON.parse(String(q.distractor_rationales_json || '{}')),
    })),
  });
});

/** Update exam pricing / pass cutoff / publish flag & immediately invalidate + rebuild KV cache */
adminRoutes.patch('/exams/:examId', async (c) => {
  const admin = c.get('user')!;
  const examId = c.req.param('examId');
  const body = await c.req.json().catch(() => null);
  const parsed = adminUpdateExamSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid exam update.' }, 400);
  }

  const exam = await c.env.DB.prepare(`SELECT slug, published_version FROM exams WHERE id = ? LIMIT 1`)
    .bind(examId)
    .first<{ slug: string; published_version: number }>();
  if (!exam) return c.json({ error: 'Exam not found.' }, 404);

  const d = parsed.data;
  const nextVersion = exam.published_version + 1;
  await c.env.DB.prepare(
    `UPDATE exams
     SET title = COALESCE(?, title),
         price_cents = COALESCE(?, price_cents),
         access_days = COALESCE(?, access_days),
         pass_threshold_pct = COALESCE(?, pass_threshold_pct),
         negative_marking_penalty = COALESCE(?, negative_marking_penalty),
         is_published = COALESCE(?, is_published),
         published_version = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?`
  )
    .bind(
      d.title ?? null,
      d.priceCents ?? null,
      d.accessDays ?? null,
      d.passThresholdPct ?? null,
      d.negativeMarkingPenalty ?? null,
      typeof d.isPublished === 'boolean' ? (d.isPublished ? 1 : 0) : null,
      nextVersion,
      examId
    )
    .run();

  await getCompiledExam(c.env, exam.slug, true);
  logSecurityEvent(c, 'ADMIN_UPDATE_EXAM', admin.id, { examId, nextVersion });

  return c.json({ ok: true, publishedVersion: nextVersion });
});

/** Create a new question & immediately bump + republish the KV exam pack */
adminRoutes.post('/questions', async (c) => {
  const admin = c.get('user')!;
  const body = await c.req.json().catch(() => null);
  const parsed = adminCreateQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid question payload.' }, 400);
  }

  const d = parsed.data;
  const exam = await c.env.DB.prepare(`SELECT slug, published_version FROM exams WHERE id = ? LIMIT 1`)
    .bind(d.examId)
    .first<{ slug: string; published_version: number }>();
  if (!exam) return c.json({ error: 'Exam not found.' }, 404);

  const maxSort = await c.env.DB.prepare(
    `SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM questions WHERE exam_id = ?`
  )
    .bind(d.examId)
    .first<{ max_sort: number }>();

  const questionId = generateId('q');
  const nextVersion = exam.published_version + 1;

  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO questions
        (id, exam_id, section_id, question_type, competency_tag, sub_skill_tag, prompt,
         options_json, correct_answer, explanation, distractor_rationales_json, difficulty, target_seconds, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).bind(
      questionId,
      d.examId,
      d.sectionId,
      d.questionType,
      d.competencyTag,
      d.subSkillTag,
      d.prompt,
      JSON.stringify(d.options),
      d.correctAnswer,
      d.explanation,
      JSON.stringify(d.distractorRationales),
      d.difficulty,
      d.targetSeconds,
      (maxSort?.max_sort ?? 0) + 1
    ),
    c.env.DB.prepare(
      `UPDATE exams SET published_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
    ).bind(nextVersion, d.examId),
  ]);

  await getCompiledExam(c.env, exam.slug, true);
  logSecurityEvent(c, 'ADMIN_CREATE_QUESTION', admin.id, { examId: d.examId, questionId });

  return c.json({ id: questionId, publishedVersion: nextVersion }, 201);
});

/** Bulk JSON Question Importer (1–100 questions atomically + immediate KV cache republish) */
adminRoutes.post('/questions/bulk', async (c) => {
  const admin = c.get('user')!;
  const body = await c.req.json().catch(() => null);
  const parsed = adminBulkQuestionsSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid bulk import JSON payload.' }, 400);
  }

  const { examId, sectionId, questions } = parsed.data;
  const exam = await c.env.DB.prepare(`SELECT slug, published_version FROM exams WHERE id = ? LIMIT 1`)
    .bind(examId)
    .first<{ slug: string; published_version: number }>();
  if (!exam) return c.json({ error: 'Exam not found.' }, 404);

  const maxSort = await c.env.DB.prepare(
    `SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM questions WHERE exam_id = ?`
  )
    .bind(examId)
    .first<{ max_sort: number }>();

  let sortOrder = (maxSort?.max_sort ?? 0) + 1;
  const nextVersion = exam.published_version + 1;
  const statements: D1PreparedStatement[] = [];

  for (const q of questions) {
    statements.push(
      c.env.DB.prepare(
        `INSERT INTO questions
          (id, exam_id, section_id, question_type, competency_tag, sub_skill_tag, prompt,
           options_json, correct_answer, explanation, distractor_rationales_json, difficulty, target_seconds, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      ).bind(
        generateId('q'),
        examId,
        sectionId,
        q.questionType,
        q.competencyTag,
        q.subSkillTag,
        q.prompt,
        JSON.stringify(q.options),
        q.correctAnswer,
        q.explanation,
        JSON.stringify(q.distractorRationales),
        q.difficulty,
        q.targetSeconds,
        sortOrder++
      )
    );
  }

  statements.push(
    c.env.DB.prepare(
      `UPDATE exams SET published_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
    ).bind(nextVersion, examId)
  );

  await c.env.DB.batch(statements);
  await getCompiledExam(c.env, exam.slug, true);
  logSecurityEvent(c, 'ADMIN_BULK_IMPORT', admin.id, { examId, count: questions.length });

  return c.json({ importedCount: questions.length, publishedVersion: nextVersion }, 201);
});

/** Soft-delete a question & immediately republish KV exam pack */
adminRoutes.delete('/questions/:questionId', async (c) => {
  const admin = c.get('user')!;
  const questionId = c.req.param('questionId');
  const row = await c.env.DB.prepare(
    `SELECT q.exam_id, e.slug, e.published_version
     FROM questions q INNER JOIN exams e ON e.id = q.exam_id
     WHERE q.id = ? LIMIT 1`
  )
    .bind(questionId)
    .first<{ exam_id: string; slug: string; published_version: number }>();

  if (!row) return c.json({ error: 'Question not found.' }, 404);
  const nextVersion = row.published_version + 1;

  await c.env.DB.batch([
    c.env.DB.prepare(`UPDATE questions SET is_active = 0 WHERE id = ?`).bind(questionId),
    c.env.DB.prepare(
      `UPDATE exams SET published_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
    ).bind(nextVersion, row.exam_id),
  ]);

  await getCompiledExam(c.env, row.slug, true);
  logSecurityEvent(c, 'ADMIN_DELETE_QUESTION', admin.id, { questionId, examId: row.exam_id });

  return c.json({ ok: true, publishedVersion: nextVersion });
});

/** Explicit one-click KV Edge Cache Publish / Warmup */
adminRoutes.post('/exams/:examId/publish-cache', async (c) => {
  const examId = c.req.param('examId');
  const exam = await c.env.DB.prepare(`SELECT slug, published_version FROM exams WHERE id = ? LIMIT 1`)
    .bind(examId)
    .first<{ slug: string; published_version: number }>();
  if (!exam) return c.json({ error: 'Exam not found.' }, 404);

  const nextVersion = exam.published_version + 1;
  await c.env.DB.prepare(`UPDATE exams SET published_version = ? WHERE id = ?`)
    .bind(nextVersion, examId)
    .run();

  const compiled = await getCompiledExam(c.env, exam.slug, true);
  return c.json({
    ok: true,
    slug: exam.slug,
    publishedVersion: nextVersion,
    cachedQuestions: compiled?.serverKeys.orderedQuestionIds.length ?? 0,
  });
});
