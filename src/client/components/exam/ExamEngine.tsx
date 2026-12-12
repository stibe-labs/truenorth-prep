import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_EDITORIAL, EASE_EXIT } from '../motion/MotionPrimitives';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Flag,
  Lock,
  NotebookPen,
  Play,
  Send,
  ShieldCheck,
  Strikethrough,
  X,
} from 'lucide-react';
import type {
  AttemptAnalyticsDTO,
  AttemptCheckpointDTO,
  AttemptMode,
  PracticeCheckResponseDTO,
  PublicExamPackDTO,
  PublicQuestionDTO,
  PublicSectionDTO,
  SubmittedAnswerInput,
} from '../../../shared/types';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';
import { RichText } from '../RichText';
import {
  EthosCrimeFrameSvg,
  QuestionVisualRenderer,
  RcmpSuspectLineupSvg,
} from '../svg/ExamVisuals';
import { ScoreReportView } from '../analytics/ScoreReportView';

/** Explicit Discriminated Union State Machine (Zero Boolean Soup!) */
type RunnerPhase =
  | { kind: 'section_intro'; sectionIdx: number }
  | { kind: 'memory_study'; sectionIdx: number; studyLeftSec: number; frameIdx: number }
  | { kind: 'memory_delay'; sectionIdx: number; delayLeftSec: number }
  | { kind: 'question_active'; sectionIdx: number; questionIdx: number }
  | { kind: 'submitting' }
  | { kind: 'completed'; analytics: AttemptAnalyticsDTO };

interface ExamEngineProps {
  pack: PublicExamPackDTO;
  attemptId: string | null; // null in Free Demo mode
  mode: AttemptMode;
  autoAdvanceSeconds: number | null;
  negativeMarkingEnabled: boolean;
  initialCheckpoint?: AttemptCheckpointDTO | null;
  onExit: () => void;
  onCompleted?: (analytics: AttemptAnalyticsDTO) => void;
  onDemoRetake?: () => void;
}

export function ExamEngine({
  pack,
  attemptId,
  mode,
  autoAdvanceSeconds,
  negativeMarkingEnabled,
  initialCheckpoint,
  onExit,
  onCompleted,
  onDemoRetake,
}: ExamEngineProps) {
  const { user } = useAuth();

  const initialPhase = useMemo<RunnerPhase>(() => {
    if (initialCheckpoint) {
      const sIdx = Math.min(Math.max(0, initialCheckpoint.sectionIndex), Math.max(0, pack.sections.length - 1));
      const sec = pack.sections[sIdx];
      const qIdx = Math.min(
        Math.max(0, initialCheckpoint.questionIndex),
        Math.max(0, (sec?.questions.length ?? 1) - 1)
      );
      return { kind: 'question_active', sectionIdx: sIdx, questionIdx: qIdx };
    }
    return { kind: 'section_intro', sectionIdx: 0 };
  }, [initialCheckpoint, pack.sections]);

  const [phase, setPhase] = useState<RunnerPhase>(initialPhase);
  const [answers, setAnswers] = useState<Record<string, string | null>>(
    () => initialCheckpoint?.answers ?? {}
  );
  const [flagged, setFlagged] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const id of initialCheckpoint?.flaggedIds ?? []) map[id] = true;
    return map;
  });
  const [eliminated, setEliminated] = useState<Record<string, Record<string, boolean>>>({});
  const [timeByQuestionMs, setTimeByQuestionMs] = useState<Record<string, number>>(
    () => initialCheckpoint?.timeByQuestionMs ?? {}
  );
  const [practiceChecks, setPracticeChecks] = useState<Record<string, PracticeCheckResponseDTO>>({});
  const [checkingPractice, setCheckingPractice] = useState(false);

  // Timers
  const [sectionRemainingSec, setSectionRemainingSec] = useState<number>(
    pack.sections[initialPhase.kind === 'question_active' ? initialPhase.sectionIdx : 0]?.durationSeconds ?? 600
  );
  const [questionRemainingSec, setQuestionRemainingSec] = useState<number | null>(autoAdvanceSeconds);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchpadText, setScratchpadText] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  const startedEpochRef = useRef<number>(Date.now());
  const questionEnteredEpochRef = useRef<number>(Date.now());
  const submittingRef = useRef<boolean>(false);

  const allQuestions = useMemo(
    () => pack.sections.flatMap((s, sIdx) => s.questions.map((q, qIdx) => ({ sIdx, qIdx, q, s }))),
    [pack.sections]
  );

  const currentSection: PublicSectionDTO | undefined =
    phase.kind !== 'submitting' && phase.kind !== 'completed'
      ? pack.sections[phase.sectionIdx]
      : undefined;

  const currentQuestion: PublicQuestionDTO | undefined =
    phase.kind === 'question_active'
      ? pack.sections[phase.sectionIdx]?.questions[phase.questionIdx]
      : undefined;

  /** Record elapsed time spent on the active question before leaving it */
  const flushCurrentQuestionTime = useCallback(() => {
    if (phase.kind !== 'question_active') return {};
    const q = pack.sections[phase.sectionIdx]?.questions[phase.questionIdx];
    if (!q) return {};
    const delta = Math.max(0, Date.now() - questionEnteredEpochRef.current);
    questionEnteredEpochRef.current = Date.now();
    const updated = { ...timeByQuestionMs, [q.id]: (timeByQuestionMs[q.id] ?? 0) + delta };
    setTimeByQuestionMs(updated);
    return updated;
  }, [phase, pack.sections, timeByQuestionMs]);

  /** Final submission to Worker API (handles both Paid Attempt & Free Demo) */
  const finalizeSubmission = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setConfirmSubmitOpen(false);
    setSubmitError(null);

    const latestTimes = flushCurrentQuestionTime();
    setPhase({ kind: 'submitting' });

    const payloadAnswers: SubmittedAnswerInput[] = allQuestions.map(({ q }) => ({
      questionId: q.id,
      selectedAnswer: answers[q.id] ?? null,
      timeSpentMs: latestTimes[q.id] ?? timeByQuestionMs[q.id] ?? 0,
      isFlagged: Boolean(flagged[q.id]),
    }));

    const totalElapsedSeconds = Math.max(1, Math.round((Date.now() - startedEpochRef.current) / 1000));

    try {
      const endpoint =
        mode === 'demo' || !attemptId
          ? '/api/exams/demo/submit'
          : `/api/attempts/${encodeURIComponent(attemptId)}/submit`;

      const res = await apiRequest<{ analytics: AttemptAnalyticsDTO }>(endpoint, {
        method: 'POST',
        body: { answers: payloadAnswers, totalElapsedSeconds },
        timeoutMs: 15000,
      });
      if (onCompleted && mode !== 'demo') {
        onCompleted(res.analytics);
        return;
      }
      setPhase({ kind: 'completed', analytics: res.analytics });
    } catch (err) {
      submittingRef.current = false;
      setSubmitError(err instanceof Error ? err.message : 'Submission failed. Please retry.');
      setPhase({
        kind: 'question_active',
        sectionIdx: Math.max(0, pack.sections.length - 1),
        questionIdx: Math.max(0, (pack.sections[pack.sections.length - 1]?.questions.length ?? 1) - 1),
      });
    }
  }, [allQuestions, answers, attemptId, flagged, flushCurrentQuestionTime, mode, onCompleted, pack.sections, timeByQuestionMs]);

  /** Transition cleanly into a section (handles locked memory study phases automatically) */
  const beginSection = useCallback(
    (sectionIdx: number) => {
      const sec = pack.sections[sectionIdx];
      if (!sec) {
        void finalizeSubmission();
        return;
      }
      setSectionRemainingSec(sec.durationSeconds);
      if (sec.studySeconds > 0 && sec.stimulus) {
        setPhase({ kind: 'memory_study', sectionIdx, studyLeftSec: sec.studySeconds, frameIdx: 0 });
      } else {
        questionEnteredEpochRef.current = Date.now();
        setQuestionRemainingSec(autoAdvanceSeconds);
        setPhase({ kind: 'question_active', sectionIdx, questionIdx: 0 });
      }
    },
    [autoAdvanceSeconds, finalizeSubmission, pack.sections]
  );

  /** Move to next question, next section, or submit */
  const goNext = useCallback(() => {
    if (phase.kind !== 'question_active') return;
    flushCurrentQuestionTime();
    const sec = pack.sections[phase.sectionIdx];
    if (!sec) return;

    if (phase.questionIdx + 1 < sec.questions.length) {
      questionEnteredEpochRef.current = Date.now();
      setQuestionRemainingSec(autoAdvanceSeconds);
      setPhase({ kind: 'question_active', sectionIdx: phase.sectionIdx, questionIdx: phase.questionIdx + 1 });
    } else if (phase.sectionIdx + 1 < pack.sections.length) {
      setPhase({ kind: 'section_intro', sectionIdx: phase.sectionIdx + 1 });
    } else {
      void finalizeSubmission();
    }
  }, [autoAdvanceSeconds, finalizeSubmission, flushCurrentQuestionTime, pack.sections, phase]);

  const goPrev = useCallback(() => {
    if (phase.kind !== 'question_active') return;
    if (phase.questionIdx > 0) {
      flushCurrentQuestionTime();
      questionEnteredEpochRef.current = Date.now();
      setQuestionRemainingSec(autoAdvanceSeconds);
      setPhase({ kind: 'question_active', sectionIdx: phase.sectionIdx, questionIdx: phase.questionIdx - 1 });
    }
  }, [autoAdvanceSeconds, flushCurrentQuestionTime, phase]);

  // Memory Study Countdown & Play-Once Storyboard Auto-Frame Progression
  useEffect(() => {
    if (phase.kind !== 'memory_study') return;
    const sec = pack.sections[phase.sectionIdx];
    const frames = sec?.stimulus?.frames;

    const timer = window.setInterval(() => {
      setPhase((cur) => {
        if (cur.kind !== 'memory_study') return cur;
        const nextLeft = cur.studyLeftSec - 1;
        if (nextLeft <= 0) {
          const delaySec = sec?.delaySeconds ?? 2;
          if (delaySec > 0) {
            return { kind: 'memory_delay', sectionIdx: cur.sectionIdx, delayLeftSec: delaySec };
          }
          questionEnteredEpochRef.current = Date.now();
          setQuestionRemainingSec(autoAdvanceSeconds);
          return { kind: 'question_active', sectionIdx: cur.sectionIdx, questionIdx: 0 };
        }
        let nextFrameIdx = cur.frameIdx;
        if (frames && frames.length > 1 && sec) {
          const elapsed = sec.studySeconds - nextLeft;
          let acc = 0;
          for (let i = 0; i < frames.length; i++) {
            acc += frames[i].durationSec;
            if (elapsed < acc) {
              nextFrameIdx = i;
              break;
            }
            nextFrameIdx = frames.length - 1;
          }
        }
        return { ...cur, studyLeftSec: nextLeft, frameIdx: nextFrameIdx };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase.kind, autoAdvanceSeconds, pack.sections]);

  // Memory Delay Screen Countdown
  useEffect(() => {
    if (phase.kind !== 'memory_delay') return;
    const timer = window.setInterval(() => {
      setPhase((cur) => {
        if (cur.kind !== 'memory_delay') return cur;
        if (cur.delayLeftSec <= 1) {
          questionEnteredEpochRef.current = Date.now();
          setQuestionRemainingSec(autoAdvanceSeconds);
          return { kind: 'question_active', sectionIdx: cur.sectionIdx, questionIdx: 0 };
        }
        return { ...cur, delayLeftSec: cur.delayLeftSec - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase.kind, autoAdvanceSeconds]);

  // Active Section Clock + Optional Per-Question Auto-Advance Timer
  useEffect(() => {
    if (phase.kind !== 'question_active') return;

    const timer = window.setInterval(() => {
      if (mode !== 'practice') {
        setSectionRemainingSec((prev) => {
          if (prev <= 1) {
            const nextSec = phase.sectionIdx + 1;
            if (nextSec < pack.sections.length) {
              setPhase({ kind: 'section_intro', sectionIdx: nextSec });
            } else {
              void finalizeSubmission();
            }
            return 0;
          }
          return prev - 1;
        });
      }

      if (autoAdvanceSeconds !== null) {
        setQuestionRemainingSec((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            goNext();
            return autoAdvanceSeconds;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, mode, autoAdvanceSeconds, finalizeSubmission, goNext, pack.sections.length]);

  // Periodic checkpoint sync to D1 for crash/reload & Resume resilience (paid attempts only)
  useEffect(() => {
    if (!attemptId || phase.kind !== 'question_active') return;
    const timeout = window.setTimeout(() => {
      void apiRequest(`/api/attempts/${encodeURIComponent(attemptId)}/checkpoint`, {
        method: 'PATCH',
        body: {
          sectionIndex: phase.sectionIdx,
          questionIndex: phase.questionIdx,
          answers,
          flaggedIds: Object.keys(flagged).filter((k) => flagged[k]),
          timeByQuestionMs,
        },
      }).catch(() => {});
    }, 1200);
    return () => window.clearTimeout(timeout);
  }, [answers, attemptId, flagged, phase, timeByQuestionMs]);

  // WCAG AA Escape key modal close
  useEffect(() => {
    if (!confirmSubmitOpen && !confirmExitOpen) return;
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setConfirmSubmitOpen(false);
        setConfirmExitOpen(false);
      }
    }
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [confirmSubmitOpen, confirmExitOpen]);

  // Select Answer Handler
  const selectAnswer = useCallback((q: PublicQuestionDTO, optId: string, slot?: 'most' | 'least') => {
    setAnswers((prev) => {
      if (q.questionType === 'sjt_most_least' && slot) {
        const [curMost = '', curLeast = ''] = (prev[q.id] || '|').split('|');
        const nextMost = slot === 'most' ? optId : curMost === optId ? '' : curMost;
        const nextLeast = slot === 'least' ? optId : curLeast === optId ? '' : curLeast;
        const combined = nextMost || nextLeast ? `${nextMost}|${nextLeast}` : null;
        return { ...prev, [q.id]: combined };
      }
      return { ...prev, [q.id]: optId };
    });
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    if (phase.kind !== 'question_active' || !currentQuestion || confirmSubmitOpen || confirmExitOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if (!currentQuestion) return;
      const k = e.key.toUpperCase();

      if (currentQuestion.questionType === 'yes_no') {
        if (k === 'Y' || k === '1') selectAnswer(currentQuestion, 'YES');
        if (k === 'N' || k === '2') selectAnswer(currentQuestion, 'NO');
      } else if (currentQuestion.questionType !== 'sjt_most_least') {
        const idxMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 };
        if (k in idxMap && currentQuestion.options[idxMap[k]]) {
          selectAnswer(currentQuestion, currentQuestion.options[idxMap[k]].id);
        } else {
          const matched = currentQuestion.options.find((o) => o.id.toUpperCase() === k);
          if (matched) selectAnswer(currentQuestion, matched.id);
        }
      }

      if (k === 'F') {
        setFlagged((p) => ({ ...p, [currentQuestion.id]: !p[currentQuestion.id] }));
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        goNext();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmExitOpen, confirmSubmitOpen, currentQuestion, goNext, phase.kind, selectAnswer]);

  // Practice Mode Instant Rationale Check
  async function handlePracticeCheck() {
    if (!attemptId || !currentQuestion) return;
    const sel = answers[currentQuestion.id];
    if (!sel || checkingPractice) return;
    setCheckingPractice(true);
    try {
      const res = await apiRequest<PracticeCheckResponseDTO>(
        `/api/attempts/${encodeURIComponent(attemptId)}/check-question`,
        {
          method: 'POST',
          body: { questionId: currentQuestion.id, selectedAnswer: sel },
        }
      );
      setPracticeChecks((prev) => ({ ...prev, [currentQuestion.id]: res }));
    } catch {
      // ignore
    } finally {
      setCheckingPractice(false);
    }
  }

  function handleExitClick() {
    if (phase.kind === 'question_active' || phase.kind === 'memory_study') {
      setConfirmExitOpen(true);
    } else {
      onExit();
    }
  }

  // Scroll back to top cleanly whenever phase, section, or question changes (critical for mobile view!)
  const activePhaseSection = 'sectionIdx' in phase ? phase.sectionIdx : -1;
  const activePhaseQuestion = phase.kind === 'question_active' ? phase.questionIdx : -1;
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [phase.kind, activePhaseSection, activePhaseQuestion]);

  if (phase.kind === 'completed') {
    return (
      <ScoreReportView
        analytics={phase.analytics}
        isDemo={mode === 'demo'}
        onRetake={onDemoRetake}
      />
    );
  }

  if (phase.kind === 'submitting') {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[#0B1628] text-white p-6">
        <div className="w-12 h-12 rounded-full border-4 border-slate-700 border-t-[#B91C1C] animate-spin mb-4" />
        <h1 className="text-xl font-bold">Grading &amp; Building 6-Layer Diagnostic Scorecard...</h1>
        <p className="text-sm text-slate-400 mt-1">
          Evaluating competency gates, pacing traps, negative-marking impact, and FSRS schedule.
        </p>
      </div>
    );
  }

  const answeredCount = allQuestions.filter(({ q }) => Boolean(answers[q.id])).length;
  const activeSectionIdx = phase.sectionIdx;
  const hasSplitVisual = Boolean(currentQuestion?.visualData);
  const currentCheck = currentQuestion ? practiceChecks[currentQuestion.id] : undefined;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F6F2] exam-watermark relative">
      {user && (
        <div
          aria-hidden="true"
          className="fixed bottom-2 right-3 text-[10px] font-mono text-slate-400/50 pointer-events-none select-none z-10"
        >
          {user.email} · {attemptId?.slice(0, 12)}
        </div>
      )}

      {/* Distraction-Free Exam Header + Segmented Section Stepper */}
      <header className="sticky top-0 z-30 bg-[#0C192C] text-white border-b border-white/10 px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleExitClick}
            aria-label="Exit simulator"
            className="w-9 h-9 rounded-md bg-white/10 hover:bg-white/16 flex items-center justify-center text-slate-200 cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold truncate">{pack.exam.shortTitle} Simulator</p>
            <p className="text-[11px] text-slate-400 truncate">{currentSection?.title}</p>
          </div>
        </div>

        {/* Center Segmented Section Stepper (Desktop) */}
        <div className="hidden xl:flex items-center gap-2 text-[11px]">
          {pack.sections.map((s, idx) => (
            <div key={s.id} className="flex items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded font-mono font-semibold ${
                  idx === activeSectionIdx
                    ? 'bg-[#B4232C] text-white'
                    : idx < activeSectionIdx
                    ? 'bg-emerald-900/80 text-emerald-300'
                    : 'bg-white/10 text-slate-400'
                }`}
              >
                Sec {idx + 1}
              </span>
              {idx < pack.sections.length - 1 && <span className="w-3 h-px bg-white/15" />}
            </div>
          ))}
          <span className="ml-2 pl-2 border-l border-white/15 font-mono text-slate-300 tabular-nums">
            {answeredCount}/{allQuestions.length} done
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {phase.kind === 'question_active' && questionRemainingSec !== null && (
            <div
              className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold tabular-nums border ${
                questionRemainingSec <= 8
                  ? 'bg-red-950 border-red-600 text-red-200 animate-pulse'
                  : 'bg-slate-800 border-slate-700 text-amber-300'
              }`}
              title="Per-Question Auto-Advance Countdown"
            >
              Q: {questionRemainingSec}s
            </div>
          )}

          {phase.kind === 'question_active' && mode !== 'practice' && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs sm:text-sm font-bold tabular-nums border ${
                sectionRemainingSec <= 60
                  ? 'bg-red-600 border-red-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatClock(sectionRemainingSec)}
            </div>
          )}

          {phase.kind === 'question_active' && (
            <button
              type="button"
              onClick={() => setScratchpadOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                scratchpadOpen
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <NotebookPen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Scratchpad</span>
            </button>
          )}

          {phase.kind === 'question_active' && (
            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Finish
            </button>
          )}
        </div>
      </header>

      {/* Auto-Advance Progress Strip */}
      {phase.kind === 'question_active' && autoAdvanceSeconds !== null && questionRemainingSec !== null && (
        <div className="h-1.5 w-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 linear ${
              questionRemainingSec <= 8 ? 'bg-red-600' : 'bg-[#0B1628]'
            }`}
            style={{ width: `${(questionRemainingSec / autoAdvanceSeconds) * 100}%` }}
          />
        </div>
      )}

      {/* PHASE 1: SECTION INTRO */}
      {phase.kind === 'section_intro' && currentSection && (
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <motion.div
            key={`intro-${phase.sectionIdx}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: EASE_EDITORIAL }}
            className="max-w-2xl w-full civic-card rounded-lg p-6 sm:p-10 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-[#F7F6F2] border border-[#0C192C]/10 text-[#0C192C] font-mono text-xs font-semibold uppercase">
                Section {phase.sectionIdx + 1} of {pack.sections.length}
              </span>
              {currentSection.studySeconds > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-50 border border-red-200 text-[#B4232C] text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  {currentSection.studySeconds}s Locked Memory Study Phase
                </span>
              )}
              {negativeMarkingEnabled && (
                <span className="px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  −{pack.exam.negativeMarkingPenalty} Negative Marking Active
                </span>
              )}
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#0C192C]">{currentSection.title}</h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {currentSection.instructions}
              </p>
            </div>

            {currentSection.stimulus?.cymbalsHint && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 text-xs sm:text-sm text-sky-950">
                <p className="font-bold text-sky-900 mb-1">Observation Strategy Tip (CYMBALS Method)</p>
                <p>{currentSection.stimulus.cymbalsHint}</p>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <span className="text-slate-500 block">Questions</span>
                <span className="text-base font-bold text-slate-900">{currentSection.questions.length} Items</span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <span className="text-slate-500 block">Section Clock</span>
                <span className="text-base font-bold text-slate-900">
                  {mode === 'practice' ? 'Untimed (Practice)' : formatClock(currentSection.durationSeconds)}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <span className="text-slate-500 block">Auto-Advance</span>
                <span className="text-base font-bold text-slate-900">
                  {autoAdvanceSeconds ? `${autoAdvanceSeconds}s / Q` : 'Manual Next'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => beginSection(phase.sectionIdx)}
              className="tactile-btn w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white font-semibold text-base cursor-pointer shadow-sm"
            >
              <Play className="w-4 h-4" />
              {currentSection.studySeconds > 0
                ? `Start ${currentSection.studySeconds}-Second Locked Study Timer`
                : 'Begin Section Now'}
            </button>
          </motion.div>
        </div>
      )}

      {/* PHASE 2: LOCKED MEMORY STUDY PHASE */}
      {phase.kind === 'memory_study' && currentSection?.stimulus && (
        <motion.div
          key={`study-${phase.sectionIdx}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
          className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 space-y-5"
        >
          <div className="bg-red-950 text-white rounded-2xl p-4 sm:p-5 border border-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Eye className="w-6 h-6 text-red-300 shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-red-300">
                  Memorize Carefully — Locked Study Window (No Going Back)
                </p>
                <p className="text-sm font-semibold text-white">{currentSection.stimulus.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="px-4 py-2 rounded-xl bg-black/40 border border-red-700 font-mono text-2xl font-extrabold tabular-nums text-amber-300">
                {formatClock(phase.studyLeftSec)}
              </div>
              {currentSection.stimulus.kind !== 'play_once_storyboard' && (
                <button
                  type="button"
                  onClick={() =>
                    setPhase({
                      kind: 'memory_delay',
                      sectionIdx: phase.sectionIdx,
                      delayLeftSec: 2,
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
                >
                  Ready Early →
                </button>
              )}
            </div>
          </div>

          {currentSection.stimulus.kind === 'mugshot_lineup' && (
            <RcmpSuspectLineupSvg stimulus={currentSection.stimulus} />
          )}

          {currentSection.stimulus.kind === 'study_booklet' && currentSection.stimulus.cards && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {currentSection.stimulus.cards.map((card) => (
                <div
                  key={card.heading}
                  className="bg-white border-2 border-slate-300 rounded-2xl p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <h2 className="text-sm font-extrabold text-[#0B1628]">{card.heading}</h2>
                    {card.badge && (
                      <span className="px-2 py-0.5 rounded bg-red-100 text-red-900 text-[10px] font-bold">
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <dl className="space-y-2 text-xs sm:text-sm">
                    {card.fields.map((f) => (
                      <div key={f.label}>
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {f.label}
                        </dt>
                        <dd className="text-slate-900 font-medium mt-0.5">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}

          {currentSection.stimulus.kind === 'play_once_storyboard' && currentSection.stimulus.frames && (
            <div className="space-y-4">
              {currentSection.stimulus.subtitle && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs sm:text-sm text-amber-950 font-medium">
                  <span className="font-extrabold uppercase text-[11px] block text-amber-900 mb-0.5">
                    Initial Police BOLO Bulletin (Memorize):
                  </span>
                  {currentSection.stimulus.subtitle}
                </div>
              )}
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>
                  CCTV Frame {phase.frameIdx + 1} of {currentSection.stimulus.frames.length} (Controls Locked — Plays Once)
                </span>
                <span className="text-red-700">Rewind &amp; Pause Disabled</span>
              </div>
              <EthosCrimeFrameSvg
                sceneKey={currentSection.stimulus.frames[phase.frameIdx].sceneKey}
                timestamp={currentSection.stimulus.frames[phase.frameIdx].timestamp}
                caption={currentSection.stimulus.frames[phase.frameIdx].caption}
                cameraLabel={currentSection.stimulus.frames[phase.frameIdx].cameraLabel}
                badgeText={currentSection.stimulus.frames[phase.frameIdx].badgeText}
                accentColor={currentSection.stimulus.frames[phase.frameIdx].accentColor}
                detailChips={currentSection.stimulus.frames[phase.frameIdx].detailChips}
              />
            </div>
          )}
        </motion.div>
      )}

      {/* PHASE 3: BRIEF MEMORY LOCK TRANSITION */}
      {phase.kind === 'memory_delay' && (
        <motion.div
          key={`delay-${phase.sectionIdx}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
          className="flex-1 flex flex-col items-center justify-center bg-[#0C192C] text-white p-6 text-center"
        >
          <div className="w-16 h-16 rounded-lg bg-red-950 border border-red-700 flex items-center justify-center mb-4">
            <EyeOff className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium">Study Material Confiscated &amp; Locked</h1>
          <p className="text-sm text-slate-300 mt-2">
            Launching recall questions from memory in{' '}
            <span className="font-mono text-amber-300 font-bold text-lg">{phase.delayLeftSec}s</span>...
          </p>
        </motion.div>
      )}

      {/* PHASE 4: ACTIVE QUESTION INTERFACE (True 50/50 Split-Screen when Visual Map/Table/Passage is Present!) */}
      {phase.kind === 'question_active' && currentSection && currentQuestion && (
        <div
          className={`mx-auto w-full px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${
            hasSplitVisual ? 'max-w-[1440px]' : 'max-w-7xl'
          }`}
        >
          {/* Main Question Card */}
          <div className={hasSplitVisual ? 'lg:col-span-9 xl:col-span-10 space-y-5' : 'lg:col-span-9 space-y-5'}>
            {submitError && (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-900">
                {submitError}
              </div>
            )}

            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0.45, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className="civic-card rounded-lg p-5 sm:p-7 space-y-5"
            >
              {/* Question Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-extrabold text-[#0B1628] bg-slate-100 px-2.5 py-1 rounded-md">
                    Q {phase.questionIdx + 1} / {currentSection.questions.length}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 font-semibold text-slate-700">
                    {currentQuestion.competencyTag}
                  </span>
                  <span className="text-slate-500 hidden sm:inline">· {currentQuestion.subSkillTag}</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setFlagged((prev) => ({
                      ...prev,
                      [currentQuestion.id]: !prev[currentQuestion.id],
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    flagged[currentQuestion.id]
                      ? 'bg-amber-100 border-amber-300 text-amber-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {flagged[currentQuestion.id] ? 'Flagged' : 'Flag'}
                  <span className="hidden md:inline text-slate-400">(F)</span>
                </button>
              </div>

              {/* Split-Screen Content Area on Desktop when visualData exists */}
              <div className={hasSplitVisual ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start' : 'space-y-5'}>
                {/* Left Pane (Sticky Visual on XL Desktop) */}
                {currentQuestion.visualData && (
                  <div className="xl:col-span-6 xl:sticky xl:top-20">
                    <QuestionVisualRenderer visual={currentQuestion.visualData} />
                  </div>
                )}

                {/* Right Pane (Prompt + Options + Rationale) */}
                <div className={hasSplitVisual ? 'xl:col-span-6 space-y-4' : 'space-y-5'}>
                  <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed whitespace-pre-line">
                    <RichText text={currentQuestion.prompt} />
                  </div>

                  {/* Answer Input by Archetype */}
                  {currentQuestion.questionType === 'yes_no' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {currentQuestion.options.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        const isCheckedCorrect = currentCheck && currentCheck.correctAnswer === opt.id;
                        const isCheckedWrong = currentCheck && selected && !currentCheck.isCorrect;
                        return (
                          <div key={opt.id} className="space-y-1.5">
                            <button
                              type="button"
                              onClick={() => selectAnswer(currentQuestion, opt.id)}
                              className={`w-full p-5 rounded-xl border-2 text-left font-bold text-base transition-colors duration-100 cursor-pointer flex items-center justify-between ${
                                isCheckedCorrect
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                  : isCheckedWrong
                                  ? 'border-red-600 bg-red-50 text-red-950'
                                  : selected
                                  ? 'border-[#0B1628] bg-[#0B1628] text-white shadow-sm'
                                  : 'border-slate-200 bg-slate-50 hover:border-slate-400 text-slate-900'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span className="hidden md:inline-flex font-mono text-xs px-2 py-0.5 rounded bg-black/10">
                                {opt.id === 'YES' ? 'Key: Y' : 'Key: N'}
                              </span>
                            </button>
                            {currentCheck?.distractorRationales[opt.id] && (
                              <p className="text-xs px-2 text-slate-600">
                                {currentCheck.distractorRationales[opt.id]}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : currentQuestion.questionType === 'sjt_most_least' ? (
                    <div className="space-y-3 pt-1">
                      <p className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                        Select ONE <strong>MOST Effective</strong> response AND ONE <strong>LEAST Effective</strong> response.
                      </p>
                      {currentQuestion.options.map((opt) => {
                        const [curMost = '', curLeast = ''] = (answers[currentQuestion.id] || '|').split('|');
                        const isMost = curMost === opt.id;
                        const isLeast = curLeast === opt.id;
                        return (
                          <div
                            key={opt.id}
                            className="rounded-xl border border-slate-200 p-3.5 space-y-2 bg-white"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="text-sm text-slate-900 leading-snug">
                                <span className="font-mono font-bold text-slate-500 mr-2">{opt.id}.</span>
                                {opt.label}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => selectAnswer(currentQuestion, opt.id, 'most')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors duration-100 cursor-pointer ${
                                    isMost
                                      ? 'bg-emerald-700 border-emerald-700 text-white'
                                      : 'bg-white border-slate-300 text-slate-700 hover:bg-emerald-50'
                                  }`}
                                >
                                  MOST
                                </button>
                                <button
                                  type="button"
                                  onClick={() => selectAnswer(currentQuestion, opt.id, 'least')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors duration-100 cursor-pointer ${
                                    isLeast
                                      ? 'bg-red-700 border-red-700 text-white'
                                      : 'bg-white border-slate-300 text-slate-700 hover:bg-red-50'
                                  }`}
                                >
                                  LEAST
                                </button>
                              </div>
                            </div>
                            {currentCheck?.distractorRationales[opt.id] && (
                              <p className="text-xs text-slate-600 pl-6 border-t border-slate-100 pt-1.5">
                                {currentCheck.distractorRationales[opt.id]}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-1">
                      {currentQuestion.options.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        const isEliminated = Boolean(eliminated[currentQuestion.id]?.[opt.id]);
                        const isCheckedCorrect = currentCheck && currentCheck.correctAnswer === opt.id;
                        const isCheckedWrong = currentCheck && selected && !currentCheck.isCorrect;
                        const optRationale = currentCheck?.distractorRationales[opt.id];

                        return (
                          <div key={opt.id} className="space-y-1">
                            <div className="flex items-stretch gap-2">
                              <button
                                type="button"
                                onClick={() => selectAnswer(currentQuestion, opt.id)}
                                className={`flex-1 text-left px-4 py-3.5 rounded-xl border-2 transition-colors duration-100 cursor-pointer flex items-start gap-3 ${
                                  isCheckedCorrect
                                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                    : isCheckedWrong
                                    ? 'border-red-600 bg-red-50 text-red-950'
                                    : selected
                                    ? 'border-[#0B1628] bg-[#0B1628] text-white shadow-xs'
                                    : isEliminated
                                    ? 'border-slate-200 bg-slate-50 text-slate-400 line-through'
                                    : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
                                }`}
                              >
                                <span
                                  className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                                    isCheckedCorrect
                                      ? 'bg-emerald-700 text-white'
                                      : isCheckedWrong
                                      ? 'bg-red-700 text-white'
                                      : selected
                                      ? 'bg-[#B91C1C] text-white'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {opt.id}
                                </span>
                                <span className="text-sm sm:text-[15px] leading-snug pt-0.5">{opt.label}</span>
                              </button>
                              <button
                                type="button"
                                title="Cross out / eliminate option"
                                aria-label={`Eliminate option ${opt.id}`}
                                onClick={() =>
                                  setEliminated((prev) => ({
                                    ...prev,
                                    [currentQuestion.id]: {
                                      ...(prev[currentQuestion.id] ?? {}),
                                      [opt.id]: !isEliminated,
                                    },
                                  }))
                                }
                                className={`w-11 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer ${
                                  isEliminated
                                    ? 'bg-slate-200 border-slate-300 text-slate-700'
                                    : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <Strikethrough className="w-4 h-4" />
                              </button>
                            </div>
                            {/* UWorld-style Inline Distractor Breakdown in Practice Mode */}
                            {optRationale && (
                              <p
                                className={`text-xs pl-12 pr-4 ${
                                  isCheckedCorrect
                                    ? 'text-emerald-800 font-semibold'
                                    : isCheckedWrong
                                    ? 'text-red-800 font-medium'
                                    : 'text-slate-500'
                                }`}
                              >
                                {isCheckedCorrect ? '✓ ' : '• '}
                                {optRationale}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Clear Choice */}
                  {answers[currentQuestion.id] && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setAnswers((p) => ({ ...p, [currentQuestion.id]: null }))}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                      >
                        Clear Answer (Leave Blank)
                      </button>
                      {negativeMarkingEnabled && (
                        <span className="text-[11px] text-amber-800 font-medium">
                          Blank = 0 pts · Wrong = −{pack.exam.negativeMarkingPenalty} pts
                        </span>
                      )}
                    </div>
                  )}

                  {/* Practice Mode Instant Explanation Box */}
                  {(mode === 'practice' || mode === 'weak_drill') && attemptId && (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      {!currentCheck ? (
                        <button
                          type="button"
                          disabled={!answers[currentQuestion.id] || checkingPractice}
                          onClick={handlePracticeCheck}
                          className="tactile-btn inline-flex items-center gap-2 px-4 py-2 rounded-md bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          {checkingPractice ? 'Checking...' : 'Check Answer & View Rationale'}
                        </button>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                          className={`rounded-md p-4 border text-xs sm:text-sm space-y-1.5 ${
                            currentCheck.isCorrect
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                              : 'bg-red-50 border-red-300 text-red-950'
                          }`}
                        >
                          <div className="flex items-center gap-2 font-semibold">
                            {currentCheck.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-red-700" />
                            )}
                            <span>
                              {currentCheck.isCorrect
                                ? 'Correct!'
                                : `Incorrect — Correct Answer: ${currentCheck.correctAnswer}`}
                            </span>
                          </div>
                          <p className="leading-relaxed">
                            <RichText text={currentCheck.explanation} />
                          </p>
                        </motion.div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Navigation Footer */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={phase.questionIdx === 0}
                  onClick={goPrev}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40 text-sm font-semibold cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  className="tactile-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-sm font-medium cursor-pointer"
                >
                  {phase.questionIdx + 1 < currentSection.questions.length
                    ? 'Next Question'
                    : phase.sectionIdx + 1 < pack.sections.length
                    ? 'Next Section'
                    : 'Submit & View Scorecard'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right Rail: Section Question Palette + Scratchpad */}
          <aside className={hasSplitVisual ? 'lg:col-span-3 xl:col-span-2 space-y-4' : 'lg:col-span-3 space-y-4'}>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Section Palette</span>
                <span className="font-mono text-slate-500">
                  {answeredCount}/{allQuestions.length}
                </span>
              </div>
              <div className="grid grid-cols-5 lg:grid-cols-4 xl:grid-cols-3 gap-1.5">
                {currentSection.questions.map((q, idx) => {
                  const isCurr = idx === phase.questionIdx;
                  const isAns = Boolean(answers[q.id]);
                  const isFlg = Boolean(flagged[q.id]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        flushCurrentQuestionTime();
                        questionEnteredEpochRef.current = Date.now();
                        setQuestionRemainingSec(autoAdvanceSeconds);
                        setPhase({ kind: 'question_active', sectionIdx: phase.sectionIdx, questionIdx: idx });
                      }}
                      className={`h-10 rounded-lg font-mono text-xs font-bold border relative cursor-pointer ${
                        isCurr
                          ? 'bg-[#0B1628] text-white border-[#0B1628]'
                          : isAns
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                      {isFlg && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1 right-1" />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="hidden md:block text-[11px] text-slate-500 pt-1 leading-relaxed">
                Keys <kbd className="px-1 bg-slate-100 rounded">A–E</kbd> / <kbd className="px-1 bg-slate-100 rounded">Y/N</kbd> · <kbd className="px-1 bg-slate-100 rounded">F</kbd> Flag · <kbd className="px-1 bg-slate-100 rounded">Enter</kbd> Next
              </div>
            </div>

            <AnimatePresence>
              {scratchpadOpen && (
                <motion.div
                  key="scratchpad-panel"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8, transition: { duration: 0.16, ease: EASE_EXIT } }}
                  transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                  className="bg-amber-50 border border-amber-300 rounded-lg p-4 space-y-2 shadow-xs"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-950">
                    <span>Scratchpad Notes</span>
                    <button
                      type="button"
                      onClick={() => setScratchpadText('')}
                      className="underline text-amber-800 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <textarea
                    rows={7}
                    value={scratchpadText}
                    onChange={(e) => setScratchpadText(e.target.value)}
                    placeholder="Map directions, mental math steps, or CYMBALS memory recall..."
                    className="w-full rounded-md border border-amber-300 bg-white p-2.5 text-xs font-mono text-slate-900 resize-y"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
        </div>
      )}

      {/* Confirm Submit Modal */}
      <AnimatePresence>
        {confirmSubmitOpen && (
          <motion.div
            key="confirm-submit-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm exam submission"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_EXIT } }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#0C192C]/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6, transition: { duration: 0.12, ease: EASE_EXIT } }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className="max-w-md w-full bg-white rounded-lg p-6 shadow-2xl border border-[#0C192C]/12 space-y-4"
            >
              <h2 className="font-display text-xl font-medium text-[#0C192C]">Submit Exam for Scoring?</h2>
              <p className="text-sm text-slate-600">
                You have answered <strong>{answeredCount}</strong> of <strong>{allQuestions.length}</strong> total
                questions. Once submitted, you will receive your full 6-layer diagnostic scorecard and unlock all
                explanations.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(false)}
                  className="tactile-btn px-4 py-2 rounded-md border border-[#0C192C]/20 text-sm font-medium text-[#0C192C] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  Keep Working
                </button>
                <button
                  type="button"
                  onClick={() => void finalizeSubmission()}
                  className="tactile-btn px-5 py-2 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white text-sm font-medium cursor-pointer"
                >
                  Submit &amp; Grade Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm Exit Mid-Exam Modal (Prevents Accidental Exit) */}
      <AnimatePresence>
        {confirmExitOpen && (
          <motion.div
            key="confirm-exit-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm exit exam"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_EXIT } }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#0C192C]/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6, transition: { duration: 0.12, ease: EASE_EXIT } }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className="max-w-md w-full bg-white rounded-lg p-6 shadow-2xl border border-[#0C192C]/12 space-y-4"
            >
              <h2 className="font-display text-xl font-medium text-[#0C192C]">Pause &amp; Leave Simulator?</h2>
              <p className="text-sm text-slate-600">
                {attemptId
                  ? 'Your current answers have been checkpointed automatically — you can resume this attempt right from your Portal.'
                  : 'Leaving the free demo will reset your current 5 demo answers.'}
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmExitOpen(false)}
                  className="tactile-btn px-4 py-2 rounded-md border border-[#0C192C]/20 text-sm font-medium text-[#0C192C] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  Stay in Exam
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmExitOpen(false);
                    onExit();
                  }}
                  className="tactile-btn px-5 py-2 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-sm font-medium cursor-pointer"
                >
                  Save &amp; Exit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
