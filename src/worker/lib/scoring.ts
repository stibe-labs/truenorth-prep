import type {
  AttemptAnalyticsDTO,
  AttemptMode,
  CompetencyBreakdownItem,
  MemoryRetentionBucket,
  NegativeMarkingDiagnostics,
  PacingDiagnostics,
  ReviewQuestionItem,
  SubmittedAnswerInput,
} from '../../shared/types';
import type { CompiledExamKeys } from './cache';

export interface GradedAnswerRecord {
  questionId: string;
  selectedAnswer: string | null;
  isCorrect: boolean;
  isSkipped: boolean;
  isFlagged: boolean;
  timeSpentMs: number;
  errorCategory: 'correct' | 'skipped' | 'time_trap' | 'rushed_error' | 'distractor_trap';
  competencyTag: string;
}

export interface ScoringOutput {
  analytics: AttemptAnalyticsDTO;
  gradedAnswers: GradedAnswerRecord[];
}

export function evaluateExamSubmission(params: {
  attemptId: string;
  mode: AttemptMode;
  serverKeys: CompiledExamKeys;
  submittedAnswers: SubmittedAnswerInput[];
  negativeMarkingEnabled: boolean;
  totalElapsedSeconds?: number;
  questionIdsOverride?: string[];
}): ScoringOutput {
  const { attemptId, mode, serverKeys, submittedAnswers, negativeMarkingEnabled, questionIdsOverride } = params;
  const answerMap = new Map<string, SubmittedAnswerInput>();
  for (const ans of submittedAnswers) {
    answerMap.set(ans.questionId, ans);
  }

  const questionIds = questionIdsOverride ?? serverKeys.orderedQuestionIds;
  const gradedAnswers: GradedAnswerRecord[] = [];
  const reviewItems: ReviewQuestionItem[] = [];

  const compStats = new Map<
    string,
    { correct: number; total: number; skipped: number; totalMs: number; targetSecSum: number }
  >();
  const memoryBuckets = new Map<string, { correct: number; total: number }>();

  let rawCorrect = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  let timeTrapCount = 0;
  let rushedErrorCount = 0;
  let knowledgeErrorCount = 0;
  let totalTimeMs = 0;
  let totalTargetSec = 0;

  // For Workstyle Likert consistency calculation
  const workstyleAnswers: Array<{ expected: number; actual: number }> = [];

  for (let i = 0; i < questionIds.length; i++) {
    const qId = questionIds[i];
    const key = serverKeys.keysById[qId];
    if (!key) continue;

    const sub = answerMap.get(qId);
    const selected = sub?.selectedAnswer?.trim() ? sub.selectedAnswer.trim() : null;
    const timeSpentMs = Math.max(0, sub?.timeSpentMs ?? 0);
    const isFlagged = Boolean(sub?.isFlagged);
    const isSkipped = !selected || selected === 'IDK';

    let isCorrect = false;
    if (!isSkipped) {
      if (key.questionType === 'likert') {
        const expected = Number(key.correctAnswer);
        const actual = Number(selected);
        // Agree/Strongly Agree on positive key (or Disagree/Strongly Disagree on reverse key)
        isCorrect = Math.abs(expected - actual) <= 1;
        if (Number.isFinite(expected) && Number.isFinite(actual)) {
          workstyleAnswers.push({ expected, actual });
        }
      } else {
        isCorrect = selected === key.correctAnswer;
      }
    }

    let errorCategory: GradedAnswerRecord['errorCategory'] = 'correct';
    if (isSkipped) {
      skippedCount++;
      errorCategory = 'skipped';
    } else if (isCorrect) {
      rawCorrect++;
      errorCategory = 'correct';
    } else {
      wrongCount++;
      const spentSec = timeSpentMs / 1000;
      if (spentSec > key.targetSeconds * 1.75) {
        errorCategory = 'time_trap';
        timeTrapCount++;
      } else if (spentSec > 0 && spentSec < Math.min(6, key.targetSeconds * 0.25)) {
        errorCategory = 'rushed_error';
        rushedErrorCount++;
      } else {
        errorCategory = 'distractor_trap';
        knowledgeErrorCount++;
      }
    }

    totalTimeMs += timeSpentMs;
    totalTargetSec += key.targetSeconds;

    const c = compStats.get(key.competencyTag) ?? {
      correct: 0,
      total: 0,
      skipped: 0,
      totalMs: 0,
      targetSecSum: 0,
    };
    c.total++;
    if (isCorrect) c.correct++;
    if (isSkipped) c.skipped++;
    c.totalMs += timeSpentMs;
    c.targetSecSum += key.targetSeconds;
    compStats.set(key.competencyTag, c);

    if (key.questionType === 'memory_recall' || key.subSkillTag.startsWith('Memory —')) {
      const bucketLabel = key.subSkillTag.replace(/^Memory —\s*/, '') || 'General Recall';
      const b = memoryBuckets.get(bucketLabel) ?? { correct: 0, total: 0 };
      b.total++;
      if (isCorrect) b.correct++;
      memoryBuckets.set(bucketLabel, b);
    }

    gradedAnswers.push({
      questionId: qId,
      selectedAnswer: selected,
      isCorrect,
      isSkipped,
      isFlagged,
      timeSpentMs,
      errorCategory,
      competencyTag: key.competencyTag,
    });

    reviewItems.push({
      questionNumber: i + 1,
      questionId: qId,
      sectionId: key.sectionId,
      sectionTitle: key.sectionTitle,
      questionType: key.questionType,
      competencyTag: key.competencyTag,
      subSkillTag: key.subSkillTag,
      prompt: key.prompt,
      visualData: key.visualData,
      stimulus: key.stimulus,
      options: key.options,
      selectedAnswer: selected,
      correctAnswer: key.correctAnswer,
      isCorrect,
      isSkipped,
      isFlagged,
      timeSpentMs,
      targetSeconds: key.targetSeconds,
      errorCategory,
      explanation: key.explanation,
      distractorRationales: key.distractorRationales,
    });
  }

  const maxScore = Math.max(1, questionIds.length);
  const rawPct = round1((rawCorrect / maxScore) * 100);
  const penaltyPerWrong = negativeMarkingEnabled ? serverKeys.exam.negativeMarkingPenalty : 0;
  const pointsLostToGuessing = round2(wrongCount * penaltyPerWrong);
  const adjustedScore = Math.max(0, round2(rawCorrect - pointsLostToGuessing));
  const adjustedPct = round1((adjustedScore / maxScore) * 100);
  const effectivePct = negativeMarkingEnabled && penaltyPerWrong > 0 ? adjustedPct : rawPct;

  const gateMin = serverKeys.exam.competencyMinPct;
  const competencies: CompetencyBreakdownItem[] = [];
  const failedCompetencyGates: string[] = [];

  for (const [competency, st] of compStats.entries()) {
    const pct = round1((st.correct / Math.max(1, st.total)) * 100);
    const avgSec = round1(st.totalMs / 1000 / Math.max(1, st.total));
    const targetSec = round1(st.targetSecSum / Math.max(1, st.total));
    const gatePassed = gateMin === null ? true : pct >= gateMin;
    if (!gatePassed) failedCompetencyGates.push(competency);

    competencies.push({
      competency,
      correct: st.correct,
      total: st.total,
      skipped: st.skipped,
      percentage: pct,
      avgSeconds: avgSec,
      targetSeconds: targetSec,
      gateMinPct: gateMin,
      gatePassed,
      status: pct >= 80 ? 'strong' : pct >= 60 ? 'developing' : 'critical',
    });
  }

  competencies.sort((a, b) => a.percentage - b.percentage);
  const weakCompetencies = competencies.filter((c) => c.percentage < 75).map((c) => c.competency);

  const avgSecondsPerQuestion = round1(totalTimeMs / 1000 / maxScore);
  const targetSecondsPerQuestion = round1(totalTargetSec / maxScore);
  const totalElapsedSeconds =
    params.totalElapsedSeconds ?? Math.max(1, Math.round(totalTimeMs / 1000));

  let paceStatus: PacingDiagnostics['paceStatus'] = 'on_pace';
  if (avgSecondsPerQuestion > targetSecondsPerQuestion * 1.35) {
    paceStatus = 'too_slow';
  } else if (avgSecondsPerQuestion > targetSecondsPerQuestion * 1.1) {
    paceStatus = 'slightly_slow';
  } else if (avgSecondsPerQuestion < targetSecondsPerQuestion * 0.35 && rushedErrorCount >= 2) {
    paceStatus = 'rushed';
  }

  const pacing: PacingDiagnostics = {
    avgSecondsPerQuestion,
    targetSecondsPerQuestion,
    paceStatus,
    timeTrapCount,
    rushedErrorCount,
    knowledgeErrorCount,
    totalElapsedSeconds,
  };

  let negAdvice = 'Negative marking is off for this exam — never leave a question blank before the clock runs out.';
  if (negativeMarkingEnabled && penaltyPerWrong > 0) {
    if (pointsLostToGuessing >= 1) {
      negAdvice = `Guessing penalized your score by −${pointsLostToGuessing} pts (${rawPct}% raw → ${adjustedPct}% adjusted). Leaving uncertain items blank protects your SSPO score.`;
    } else if (skippedCount > maxScore * 0.25) {
      negAdvice = `You avoided guessing penalties (−${pointsLostToGuessing} pts), but leaving ${skippedCount} of ${maxScore} items blank severely capped your score. Train faster pacing to attempt more items accurately.`;
    } else {
      negAdvice = 'Strong SSPO penalty discipline — high accuracy and selective skipping kept negative-marking deductions minimal.';
    }
  }

  const negativeMarking: NegativeMarkingDiagnostics = {
    enabled: negativeMarkingEnabled && penaltyPerWrong > 0,
    penaltyPerWrong,
    rawCorrect,
    wrongCount,
    skippedCount,
    rawPercentage: rawPct,
    adjustedScore,
    adjustedPercentage: adjustedPct,
    pointsLostToGuessing,
    advice: negAdvice,
  };

  const memoryProfile: MemoryRetentionBucket[] = Array.from(memoryBuckets.entries()).map(([bucket, st]) => ({
    bucket,
    correct: st.correct,
    total: st.total,
    percentage: round1((st.correct / Math.max(1, st.total)) * 100),
  }));

  let workstyleConsistencyPct: number | null = null;
  if (workstyleAnswers.length > 0) {
    const aligned = workstyleAnswers.filter((w) => Math.abs(w.expected - w.actual) <= 1).length;
    workstyleConsistencyPct = round1((aligned / workstyleAnswers.length) * 100);
  }

  const passed = effectivePct >= serverKeys.exam.passThresholdPct && failedCompetencyGates.length === 0;
  let readinessTier: AttemptAnalyticsDTO['readinessTier'] = 'not_ready';
  if (effectivePct >= 85 && failedCompetencyGates.length === 0) {
    readinessTier = 'exam_ready';
  } else if (effectivePct >= 75 && failedCompetencyGates.length === 0) {
    readinessTier = 'competitive';
  } else if (effectivePct >= 60) {
    readinessTier = 'developing';
  }

  const fsrsScheduledCount = gradedAnswers.filter((a) => !a.isCorrect || a.errorCategory === 'time_trap').length;

  const analytics: AttemptAnalyticsDTO = {
    attemptId,
    examSlug: serverKeys.exam.slug,
    examTitle: serverKeys.exam.title,
    mode,
    completedAt: new Date().toISOString(),
    rawScore: rawCorrect,
    adjustedScore,
    maxScore,
    percentage: effectivePct,
    passed,
    passThresholdPct: serverKeys.exam.passThresholdPct,
    competencyMinPct: gateMin,
    failedCompetencyGates,
    readinessTier,
    competencies,
    pacing,
    negativeMarking,
    memoryProfile,
    workstyleConsistencyPct,
    reviewItems,
    weakCompetencies,
    fsrsScheduledCount,
  };

  return { analytics, gradedAnswers };
}

/** Lightweight FSRS-4.5 next-interval scheduler for weak-area spaced repetition */
export function computeNextFsrsState(params: {
  prevStability: number;
  prevDifficulty: number;
  prevReps: number;
  prevLapses: number;
  isCorrect: boolean;
  wasSlow: boolean;
}): { stability: number; difficulty: number; reps: number; lapses: number; dueAtIso: string } {
  const { prevStability, prevDifficulty, prevReps, prevLapses, isCorrect, wasSlow } = params;
  // Rating: 1=Again (wrong), 2=Hard (slow right), 3=Good (normal right)
  let stability = prevStability;
  let difficulty = prevDifficulty;
  let reps = prevReps;
  let lapses = prevLapses;
  let nextDays = 1;

  if (!isCorrect) {
    lapses += 1;
    reps = 0;
    difficulty = Math.min(10, round2(difficulty + 0.8));
    stability = Math.max(0.5, round2(prevStability * 0.4));
    nextDays = 0.25; // Due in 6 hours for immediate reinforcement
  } else if (wasSlow) {
    reps += 1;
    difficulty = Math.min(10, round2(difficulty + 0.15));
    stability = round2(Math.max(1.2, prevStability * 1.4));
    nextDays = Math.min(14, Math.max(1, Math.round(stability)));
  } else {
    reps += 1;
    difficulty = Math.max(1, round2(difficulty - 0.3));
    stability = round2(Math.max(2.0, prevStability * (2.2 - difficulty * 0.08)));
    nextDays = Math.min(60, Math.max(2, Math.round(stability)));
  }

  const dueDate = new Date(Date.now() + nextDays * 24 * 60 * 60 * 1000);
  return {
    stability,
    difficulty,
    reps,
    lapses,
    dueAtIso: dueDate.toISOString(),
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
