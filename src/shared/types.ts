export type UserRole = 'student' | 'admin';

export type SectionType =
  | 'standard'
  | 'memory_image'
  | 'memory_text'
  | 'memory_video'
  | 'workstyle';

export type QuestionType =
  | 'mcq'
  | 'yes_no'
  | 'map_mcq'
  | 'memory_recall'
  | 'sjt'
  | 'sjt_most_least'
  | 'likert'
  | 'editing_mcq';

export type AttemptMode = 'exam' | 'practice' | 'weak_drill' | 'demo';

export interface UserDTO {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  locale: 'en' | 'fr';
  createdAt: string;
}

export interface ExamSummaryDTO {
  id: string;
  slug: string;
  locale: 'en' | 'fr';
  title: string;
  shortTitle: string;
  agency: string;
  province: string;
  description: string;
  priceCents: number;
  accessDays: number;
  officialQuestionCount: number;
  officialDurationMinutes: number;
  seededQuestionCount: number;
  durationSeconds: number;
  passThresholdPct: number;
  competencyMinPct: number | null;
  negativeMarkingPenalty: number;
  retakeWaitLabel: string;
  highlights: string[];
  isFeatured: boolean;
  publishedVersion: number;
  isPublished: boolean;
  hasAccess?: boolean;
  accessExpiresAt?: string | null;
}

export interface MemoryStimulus {
  kind: 'mugshot_lineup' | 'crime_scene' | 'police_bulletin' | 'study_booklet' | 'play_once_storyboard';
  title: string;
  subtitle?: string;
  cymbalsHint?: string;
  sceneKey?: string;
  frames?: Array<{
    timestamp: string;
    caption: string;
    sceneKey: string;
    durationSec: number;
  }>;
  cards?: Array<{
    heading: string;
    badge?: string;
    fields: Array<{ label: string; value: string }>;
  }>;
  bodyParagraphs?: string[];
}

export interface QuestionVisualData {
  kind: 'street_map' | 'manifest_table' | 'spatial_rotation' | 'passage_edit' | 'witness_summary';
  mapKey?: string;
  title?: string;
  headers?: string[];
  rows?: string[][];
  rules?: string[];
  passageText?: string;
  spatialKey?: string;
  keyFactsChecklist?: string[];
}

export interface QuestionOption {
  id: string;
  label: string;
}

/** Public question payload served to students — NEVER includes correct answers or rationales */
export interface PublicQuestionDTO {
  id: string;
  sectionId: string;
  questionType: QuestionType;
  competencyTag: string;
  subSkillTag: string;
  prompt: string;
  visualData: QuestionVisualData | null;
  options: QuestionOption[];
  difficulty: 1 | 2 | 3;
  targetSeconds: number;
  sortOrder: number;
}

export interface PublicSectionDTO {
  id: string;
  title: string;
  competencyKey: string;
  sectionType: SectionType;
  instructions: string;
  durationSeconds: number;
  studySeconds: number;
  delaySeconds: number;
  perQuestionSeconds: number | null;
  stimulus: MemoryStimulus | null;
  sortOrder: number;
  questions: PublicQuestionDTO[];
}

export interface PublicExamPackDTO {
  exam: ExamSummaryDTO;
  version: number;
  sections: PublicSectionDTO[];
}

/** Answer format supports single option ('A') or dual SJT ('A|D' for MOST|LEAST) */
export interface SubmittedAnswerInput {
  questionId: string;
  selectedAnswer: string | null;
  timeSpentMs: number;
  isFlagged: boolean;
}

export interface CompetencyBreakdownItem {
  competency: string;
  correct: number;
  total: number;
  skipped: number;
  percentage: number;
  avgSeconds: number;
  targetSeconds: number;
  gateMinPct: number | null;
  gatePassed: boolean;
  status: 'strong' | 'developing' | 'critical';
}

export interface PacingDiagnostics {
  avgSecondsPerQuestion: number;
  targetSecondsPerQuestion: number;
  paceStatus: 'on_pace' | 'slightly_slow' | 'too_slow' | 'rushed';
  timeTrapCount: number;
  rushedErrorCount: number;
  knowledgeErrorCount: number;
  totalElapsedSeconds: number;
}

export interface NegativeMarkingDiagnostics {
  enabled: boolean;
  penaltyPerWrong: number;
  rawCorrect: number;
  wrongCount: number;
  skippedCount: number;
  rawPercentage: number;
  adjustedScore: number;
  adjustedPercentage: number;
  pointsLostToGuessing: number;
  advice: string;
}

export interface MemoryRetentionBucket {
  bucket: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface ReviewQuestionItem {
  questionNumber: number;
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
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  isSkipped: boolean;
  isFlagged: boolean;
  timeSpentMs: number;
  targetSeconds: number;
  errorCategory: 'correct' | 'skipped' | 'time_trap' | 'rushed_error' | 'distractor_trap';
  explanation: string;
  distractorRationales: Record<string, string>;
}

export interface AttemptAnalyticsDTO {
  attemptId: string;
  examSlug: string;
  examTitle: string;
  mode: AttemptMode;
  completedAt: string;
  rawScore: number;
  adjustedScore: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  passThresholdPct: number;
  competencyMinPct: number | null;
  failedCompetencyGates: string[];
  readinessTier: 'not_ready' | 'developing' | 'competitive' | 'exam_ready';
  competencies: CompetencyBreakdownItem[];
  pacing: PacingDiagnostics;
  negativeMarking: NegativeMarkingDiagnostics;
  memoryProfile: MemoryRetentionBucket[];
  workstyleConsistencyPct: number | null;
  reviewItems: ReviewQuestionItem[];
  weakCompetencies: string[];
  fsrsScheduledCount: number;
}

export interface AttemptHistoryItemDTO {
  id: string;
  examId: string;
  examSlug: string;
  examTitle: string;
  mode: AttemptMode;
  status: 'in_progress' | 'completed' | 'expired';
  rawScore: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  avgSecondsPerQ: number;
  startedAt: string;
  completedAt: string | null;
}

export interface PracticeCheckResponseDTO {
  questionId: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  distractorRationales: Record<string, string>;
}

export interface AttemptCheckpointDTO {
  sectionIndex: number;
  questionIndex: number;
  answers: Record<string, string | null>;
  flaggedIds: string[];
  timeByQuestionMs: Record<string, number>;
}

export interface OrderReceiptDTO {
  id: string;
  package_type: 'single' | 'bundle_all';
  exam_id: string | null;
  exam_title: string | null;
  amount_cents: number;
  tax_cents: number;
  currency: string;
  status: string;
  created_at: string;
  paid_at: string | null;
}

export interface DashboardResponseDTO {
  user: UserDTO;
  exams: ExamSummaryDTO[];
  entitlements: Array<{
    examId: string;
    examSlug: string;
    examTitle: string;
    expiresAt: string;
    status: string;
  }>;
  recentAttempts: AttemptHistoryItemDTO[];
  dueFsrsCount: number;
  overallReadinessPct: number | null;
  totalQuestionsPracticed: number;
  averageAccuracyPct: number | null;
}
