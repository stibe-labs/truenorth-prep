import type {
  ExamSummaryDTO,
  MemoryStimulus,
  PublicExamPackDTO,
  PublicQuestionDTO,
  PublicSectionDTO,
  QuestionOption,
  QuestionType,
  QuestionVisualData,
  SectionType,
} from '../../shared/types';

export interface ServerQuestionKey {
  questionId: string;
  sectionId: string;
  sectionTitle: string;
  questionType: QuestionType;
  competencyTag: string;
  subSkillTag: string;
  prompt: string;
  visualData: QuestionVisualData | null;
  stimulus: MemoryStimulus | null;
  options: QuestionOption[];
  correctAnswer: string;
  explanation: string;
  distractorRationales: Record<string, string>;
  targetSeconds: number;
}

export interface CompiledExamKeys {
  exam: ExamSummaryDTO;
  version: number;
  keysById: Record<string, ServerQuestionKey>;
  orderedQuestionIds: string[];
}

export interface RawExamRow {
  id: string;
  slug: string;
  locale: 'en' | 'fr';
  title: string;
  short_title: string;
  agency: string;
  province: string;
  description: string;
  price_cents: number;
  access_days: number;
  official_question_count: number;
  official_duration_minutes: number;
  duration_seconds: number;
  pass_threshold_pct: number;
  competency_min_pct: number | null;
  negative_marking_penalty: number;
  retake_wait_label: string;
  highlights_json: string;
  is_featured: number;
  published_version: number;
  is_published: number;
  seeded_count?: number;
}

interface RawSectionRow {
  id: string;
  title: string;
  competency_key: string;
  section_type: SectionType;
  instructions: string;
  duration_seconds: number;
  study_seconds: number;
  delay_seconds: number;
  per_question_seconds: number | null;
  stimulus_json: string | null;
  exhibits_json: string | null;
  sort_order: number;
}

interface RawQuestionRow {
  id: string;
  section_id: string;
  exhibit_id: string | null;
  question_type: QuestionType;
  competency_tag: string;
  sub_skill_tag: string;
  prompt: string;
  visual_data_json: string | null;
  options_json: string;
  correct_answer: string;
  explanation: string;
  distractor_rationales_json: string;
  difficulty: 1 | 2 | 3;
  target_seconds: number;
  sort_order: number;
}

export function mapExamRow(r: RawExamRow): ExamSummaryDTO {
  return {
    id: r.id,
    slug: r.slug,
    locale: r.locale,
    title: r.title,
    shortTitle: r.short_title,
    agency: r.agency,
    province: r.province,
    description: r.description,
    priceCents: r.price_cents,
    accessDays: r.access_days,
    officialQuestionCount: r.official_question_count,
    officialDurationMinutes: r.official_duration_minutes,
    seededQuestionCount: r.seeded_count ?? 0,
    durationSeconds: r.duration_seconds,
    passThresholdPct: r.pass_threshold_pct,
    competencyMinPct: r.competency_min_pct,
    negativeMarkingPenalty: r.negative_marking_penalty,
    retakeWaitLabel: r.retake_wait_label,
    highlights: safeJsonParse<string[]>(r.highlights_json, []),
    isFeatured: r.is_featured === 1,
    publishedVersion: r.published_version,
    isPublished: r.is_published === 1,
  };
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const KV_TTL_SECONDS = 3600; // 1 hour versioned edge cache; bumped immediately on publish

/**
 * Compiles & caches two immutable versioned JSON blobs in Cloudflare KV:
 *  1) `exam:public:{slug}:v{n}` — Stripped of ALL answer keys & explanations (safe to serve at edge scale).
 *  2) `exam:keys:{slug}:v{n}`   — Server-only grading dictionary for <5ms Worker grading (zero D1 reads!).
 */
export async function getCompiledExam(
  env: Env,
  slug: string,
  forceRebuild = false
): Promise<{ publicPack: PublicExamPackDTO; serverKeys: CompiledExamKeys } | null> {
  const examRow = await env.DB.prepare(
    `SELECT e.id, e.slug, e.locale, e.title, e.short_title, e.agency, e.province, e.description,
            e.price_cents, e.access_days, e.official_question_count, e.official_duration_minutes,
            e.duration_seconds, e.pass_threshold_pct, e.competency_min_pct, e.negative_marking_penalty,
            e.retake_wait_label, e.highlights_json, e.is_featured, e.published_version, e.is_published,
            (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id AND q.is_active = 1) AS seeded_count
     FROM exams e
     WHERE e.slug = ? LIMIT 1`
  )
    .bind(slug)
    .first<RawExamRow>();

  if (!examRow) return null;

  const publicKey = `exam:public:${slug}:v${examRow.published_version}`;
  const serverKey = `exam:keys:${slug}:v${examRow.published_version}`;

  if (!forceRebuild) {
    const [cachedPublic, cachedServer] = await Promise.all([
      env.EXAM_KV.get<PublicExamPackDTO>(publicKey, 'json'),
      env.EXAM_KV.get<CompiledExamKeys>(serverKey, 'json'),
    ]);
    if (cachedPublic && cachedServer) {
      return { publicPack: cachedPublic, serverKeys: cachedServer };
    }
  }

  // Single-pass query for sections and questions (Zero N+1!)
  const [sectionsRes, questionsRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, title, competency_key, section_type, instructions, duration_seconds,
              study_seconds, delay_seconds, per_question_seconds, stimulus_json, exhibits_json, sort_order
       FROM exam_sections
       WHERE exam_id = ?
       ORDER BY sort_order ASC`
    )
      .bind(examRow.id)
      .all<RawSectionRow>(),
    env.DB.prepare(
      `SELECT id, section_id, exhibit_id, question_type, competency_tag, sub_skill_tag, prompt,
              visual_data_json, options_json, correct_answer, explanation,
              distractor_rationales_json, difficulty, target_seconds, sort_order
       FROM questions
       WHERE exam_id = ? AND is_active = 1
       ORDER BY sort_order ASC`
    )
      .bind(examRow.id)
      .all<RawQuestionRow>(),
  ]);

  const examDto = mapExamRow(examRow);
  const questionsBySection = new Map<string, RawQuestionRow[]>();
  for (const q of questionsRes.results) {
    const list = questionsBySection.get(q.section_id) ?? [];
    list.push(q);
    questionsBySection.set(q.section_id, list);
  }

  const publicSections: PublicSectionDTO[] = [];
  const keysById: Record<string, ServerQuestionKey> = {};
  const orderedQuestionIds: string[] = [];

  for (const sec of sectionsRes.results) {
    const stimulus = safeJsonParse<MemoryStimulus | null>(sec.stimulus_json, null);
    const exhibits = safeJsonParse<MemoryStimulus[]>(sec.exhibits_json, []);
    const exhibitLookup = new Map<string, MemoryStimulus>();
    if (stimulus?.id) exhibitLookup.set(stimulus.id, stimulus);
    if (stimulus?.sceneKey) exhibitLookup.set(stimulus.sceneKey, stimulus);
    for (const ex of exhibits) {
      if (ex.id) exhibitLookup.set(ex.id, ex);
      if (ex.sceneKey) exhibitLookup.set(ex.sceneKey, ex);
    }

    const secQs = questionsBySection.get(sec.id) ?? [];
    const publicQs: PublicQuestionDTO[] = secQs.map((q) => {
      const visualData = safeJsonParse<QuestionVisualData | null>(q.visual_data_json, null);
      const options = safeJsonParse<QuestionOption[]>(q.options_json, []);
      const distractorRationales = safeJsonParse<Record<string, string>>(q.distractor_rationales_json, {});
      const matchedStimulus = (q.exhibit_id ? exhibitLookup.get(q.exhibit_id) : null) ?? stimulus;

      orderedQuestionIds.push(q.id);
      keysById[q.id] = {
        questionId: q.id,
        sectionId: sec.id,
        sectionTitle: sec.title,
        questionType: q.question_type,
        competencyTag: q.competency_tag,
        subSkillTag: q.sub_skill_tag,
        prompt: q.prompt,
        visualData,
        stimulus: matchedStimulus,
        options,
        correctAnswer: q.correct_answer,
        explanation: q.explanation,
        distractorRationales,
        targetSeconds: q.target_seconds,
      };

      return {
        id: q.id,
        sectionId: sec.id,
        exhibitId: q.exhibit_id ?? null,
        questionType: q.question_type,
        competencyTag: q.competency_tag,
        subSkillTag: q.sub_skill_tag,
        prompt: q.prompt,
        visualData,
        options,
        difficulty: q.difficulty,
        targetSeconds: q.target_seconds,
        sortOrder: q.sort_order,
      };
    });

    publicSections.push({
      id: sec.id,
      title: sec.title,
      competencyKey: sec.competency_key,
      sectionType: sec.section_type,
      instructions: sec.instructions,
      durationSeconds: sec.duration_seconds,
      studySeconds: sec.study_seconds,
      delaySeconds: sec.delay_seconds,
      perQuestionSeconds: sec.per_question_seconds,
      stimulus,
      exhibits: exhibits.length > 0 ? exhibits : undefined,
      sortOrder: sec.sort_order,
      questions: publicQs,
    });
  }

  const publicPack: PublicExamPackDTO = {
    exam: examDto,
    version: examRow.published_version,
    sections: publicSections,
  };
  const serverKeys: CompiledExamKeys = {
    exam: examDto,
    version: examRow.published_version,
    keysById,
    orderedQuestionIds,
  };

  await Promise.all([
    env.EXAM_KV.put(publicKey, JSON.stringify(publicPack), { expirationTtl: KV_TTL_SECONDS }),
    env.EXAM_KV.put(serverKey, JSON.stringify(serverKeys), { expirationTtl: KV_TTL_SECONDS }),
  ]);

  return { publicPack, serverKeys };
}

/** Curated 5-Question Interactive Free Demo showcasing Spelling, Map, Manifest Table & Live Timed Memory! */
export async function getFreeDemoPack(
  env: Env
): Promise<{ publicPack: PublicExamPackDTO; serverKeys: CompiledExamKeys } | null> {
  const [oacp, cbsa, rcmp] = await Promise.all([
    getCompiledExam(env, 'oacp-sspo'),
    getCompiledExam(env, 'cbsa-otee'),
    getCompiledExam(env, 'rcmp-oea'),
  ]);
  if (!oacp || !cbsa || !rcmp) return null;

  const qSpelling = oacp.publicPack.sections[0]?.questions.find((q) => q.id === 'q_oacp_02');
  const qMap = oacp.publicPack.sections[2]?.questions.find((q) => q.id === 'q_oacp_11');
  const qManifest = cbsa.publicPack.sections[0]?.questions.find((q) => q.id === 'q_cbsa_01');
  const rcmpMemSec = rcmp.publicPack.sections[0];
  const rcmpOrigMemQs = (rcmpMemSec?.questions ?? []).filter(
    (q) => !q.exhibitId || q.exhibitId === 'rcmp_lineup_1'
  );
  const rcmpMemQs = (rcmpOrigMemQs.length >= 2 ? rcmpOrigMemQs : rcmpMemSec?.questions ?? []).slice(0, 2);

  const demoExam: ExamSummaryDTO = {
    ...oacp.publicPack.exam,
    id: 'exam_free_demo',
    slug: 'free-demo',
    title: 'Interactive Canadian Exam Simulator — Live 5-Question Demo',
    shortTitle: 'Free Demo',
    agency: 'OACP · CBSA OTEE · RCMP OEA Sampler',
    province: 'Canada-Wide',
    description:
      'Experience the exact simulator interface free: Rapid OACP Yes/No Spelling, One-Way Street Map Navigation, CBSA Cargo Manifest Logic, and a Live 30-Second Locked Visual Suspect Memory Test.',
    priceCents: 0,
    officialQuestionCount: 5,
    officialDurationMinutes: 4,
    seededQuestionCount: 5,
    durationSeconds: 240,
    passThresholdPct: 60,
    competencyMinPct: null,
    negativeMarkingPenalty: 0,
  };

  const sec1: PublicSectionDTO = {
    id: 'sec_demo_core',
    title: 'Part 1 — OACP Spelling, Patrol Map & CBSA Cargo Logic',
    competencyKey: 'Core Cognitive',
    sectionType: 'standard',
    instructions: 'Answer 3 high-signal Canadian exam questions spanning Ontario OACP and CBSA OTEE.',
    durationSeconds: 150,
    studySeconds: 0,
    delaySeconds: 0,
    perQuestionSeconds: 45,
    stimulus: null,
    sortOrder: 1,
    questions: [qSpelling, qMap, qManifest].filter((x): x is PublicQuestionDTO => Boolean(x)),
  };

  const sec2: PublicSectionDTO = {
    id: 'sec_demo_memory',
    title: 'Part 2 — Live Timed Memory Test (25s Locked Suspect BOLO)',
    competencyKey: 'Memory Quotient',
    sectionType: 'memory_image',
    instructions:
      'Study the RCMP Suspect Lineup & Vehicle BOLO for 25 seconds. Once time expires, the graphic locks permanently and 2 recall questions begin automatically.',
    durationSeconds: 90,
    studySeconds: 25,
    delaySeconds: 2,
    perQuestionSeconds: 35,
    stimulus: rcmpMemSec?.stimulus ?? null,
    sortOrder: 2,
    questions: rcmpMemQs,
  };

  const keysById: Record<string, ServerQuestionKey> = {};
  const orderedQuestionIds: string[] = [];
  const allServerPools = [oacp.serverKeys.keysById, cbsa.serverKeys.keysById, rcmp.serverKeys.keysById];

  for (const sec of [sec1, sec2]) {
    for (const q of sec.questions) {
      orderedQuestionIds.push(q.id);
      for (const pool of allServerPools) {
        if (pool[q.id]) {
          keysById[q.id] = { ...pool[q.id], sectionId: sec.id, sectionTitle: sec.title };
          break;
        }
      }
    }
  }

  return {
    publicPack: { exam: demoExam, version: 1, sections: [sec1, sec2] },
    serverKeys: { exam: demoExam, version: 1, keysById, orderedQuestionIds },
  };
}
