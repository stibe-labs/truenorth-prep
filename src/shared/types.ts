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

export interface SuspectCardVisual {
  number: number;
  name: string;
  height: string;
  hairColor: string;
  skinTone: string;
  hatColor?: string | null;
  glasses?: boolean;
  beard?: boolean;
  scarSide?: 'left' | 'right' | null;
  jacketColor: string;
  jacketLabel: string;
  markLabel: string;
  notes: string[];
}

export interface VehicleBoloVisual {
  colorHex: string;
  bodyLabel: string;
  plateProvince: string;
  plateNumber: string;
  lastSeen: string;
}

export interface MemoryStimulus {
  id?: string;
  kind: 'mugshot_lineup' | 'crime_scene' | 'police_bulletin' | 'study_booklet' | 'play_once_storyboard';
  title: string;
  subtitle?: string;
  caseNumber?: string;
  cymbalsHint?: string;
  sceneKey?: string;
  suspects?: SuspectCardVisual[];
  vehicle?: VehicleBoloVisual;
  frames?: Array<{
    timestamp: string;
    caption: string;
    sceneKey: string;
    durationSec: number;
    cameraLabel?: string;
    badgeText?: string;
    accentColor?: string;
    detailChips?: string[];
  }>;
  cards?: Array<{
    heading: string;
    badge?: string;
    fields: Array<{ label: string; value: string }>;
  }>;
  bodyParagraphs?: string[];
}

export interface DynamicStreetGridSpec {
  avenues: Array<{ name: string; dir: 'two-way' | 'east' | 'west' }>; // Top (0) -> Bottom (1 or 2)
  streets: Array<{ name: string; dir: 'two-way' | 'north' | 'south' }>; // Left (0) -> Right (1 or 2)
  landmarks: Array<{
    name: string;
    sublabel: string;
    col: number; // 0..streets.length (block slot left-to-right)
    row: number; // 0..avenues.length (block slot top-to-bottom)
    tone: 'blue' | 'red' | 'amber' | 'green' | 'navy';
  }>;
  startMarker?: {
    streetIdx: number;
    avenueIdx: number;
    facing: 'N' | 'S' | 'E' | 'W';
    label?: string;
  };
}

export interface DynamicCubeNetSpec {
  // Cross net: top(0), left(1), center(2), right(3), bottom(4), tail(5)
  // Opposites: 0<->4, 1<->3, 2<->5
  faces: Array<{ sym: string; highlight?: boolean }>;
}

export interface DynamicRotationSpec {
  shape: 'L' | 'F' | 'P' | 'Z' | 'T';
  baseRot?: number;
  options: Array<{ label: string; rot: number; flip: boolean }>;
}

export interface VisualSpotDiffSpec {
  theme: 'passport_seal' | 'cargo_gauge' | 'port_signal' | 'border_badge' | 'container_schematic';
  primaryColor: string;
  accentColor: string;
  codeText: string;
  needleAngle: number; // degrees
  barCount: number; // 3..5
  dotCorner: 'tl' | 'tr' | 'bl' | 'br';
  cards: Array<{
    letter: 'A' | 'B' | 'C' | 'D';
    flaw:
      | 'none'
      | 'missing_bar'
      | 'flipped_needle'
      | 'wrong_dot_corner'
      | 'swapped_accent'
      | 'missing_ring'
      | 'altered_code';
  }>;
}

export interface InboxMessageSpec {
  channel: 'Email' | 'Voicemail' | 'Telephone Call';
  eventTitle: string;
  eventDateTime: string;
  from: string;
  to: string;
  sentDateTime: string;
  subject: string;
  body: string;
  showPriorityGuide?: boolean;
}

export interface CollisionDiagramOption {
  letter: 'A' | 'B' | 'C' | 'D';
  v1Dir: 'N' | 'S' | 'E' | 'W';
  v2Dir: 'N' | 'S' | 'E' | 'W';
  v1Turn?: 'straight' | 'left' | 'right';
  impactCorner: 'NW' | 'NE' | 'SW' | 'SE' | 'CENTER';
}

export interface CollisionDiagramSpec {
  nsRoad: string;
  ewRoad: string;
  options: CollisionDiagramOption[];
}

export interface DataChartSpec {
  subtitle?: string;
  yAxisLabel: string;
  unit?: string;
  bars: Array<{ label: string; value: number; color?: string }>;
}

export interface CoordGridSpec {
  cols: string[]; // e.g., ['A', 'B', 'C', 'D', 'E']
  rows: number[]; // e.g., [1, 2, 3, 4, 5]
  markers: Array<{
    col: number; // 0..4
    row: number; // 0..4
    label: string;
    tone: 'navy' | 'red' | 'green' | 'amber' | 'blue';
  }>;
  startCell?: { col: number; row: number; label?: string };
}

export interface QuestionVisualData {
  kind:
    | 'street_map'
    | 'manifest_table'
    | 'spatial_rotation'
    | 'passage_edit'
    | 'witness_summary'
    | 'visual_spot_diff'
    | 'inbox_message'
    | 'collision_diagram'
    | 'data_chart'
    | 'coord_grid';
  mapKey?: string;
  streetGrid?: DynamicStreetGridSpec;
  title?: string;
  headers?: string[];
  rows?: string[][];
  rules?: string[];
  passageText?: string;
  spatialKey?: string;
  cubeNet?: DynamicCubeNetSpec;
  rotation2d?: DynamicRotationSpec;
  spotDiff?: VisualSpotDiffSpec;
  inboxMessage?: InboxMessageSpec;
  collisionDiagram?: CollisionDiagramSpec;
  dataChart?: DataChartSpec;
  coordGrid?: CoordGridSpec;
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
  exhibitId?: string | null;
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
  exhibits?: MemoryStimulus[];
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
