import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Flag,
  Printer,
  RotateCcw,
  ShieldAlert,
  Target,
  XCircle,
} from 'lucide-react';
import type { AttemptAnalyticsDTO, ReviewQuestionItem } from '../../../shared/types';
import { RichText } from '../RichText';
import { AnimatedBar, CountUpValue, SlideReveal } from '../motion/MotionPrimitives';
import { getExamMedia, TopographicContourBg } from '../svg/BrandVectors';
import {
  EthosCrimeFrameSvg,
  QuestionVisualRenderer,
  RcmpSuspectLineupSvg,
} from '../svg/ExamVisuals';

const TIER_STYLES: Record<AttemptAnalyticsDTO['readinessTier'], { label: string; badge: string }> = {
  exam_ready: { label: 'Exam-Ready (85%+)', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  competitive: { label: 'Competitive (75–84%)', badge: 'bg-sky-100 text-sky-900 border-sky-300' },
  developing: { label: 'Developing (60–74%)', badge: 'bg-amber-100 text-amber-900 border-amber-300' },
  not_ready: { label: 'Needs Focused Training (<60%)', badge: 'bg-red-100 text-red-900 border-red-300' },
};

export function ScoreReportView({
  analytics,
  isDemo = false,
  onRetake,
}: {
  analytics: AttemptAnalyticsDTO;
  isDemo?: boolean;
  onRetake?: () => void;
}) {
  const [filter, setFilter] = useState<'all' | 'incorrect' | 'skipped' | 'flagged' | 'slow'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(
    analytics.reviewItems.find((i) => !i.isCorrect)?.questionId ?? analytics.reviewItems[0]?.questionId ?? null
  );

  const tier = TIER_STYLES[analytics.readinessTier];
  const media = getExamMedia(analytics.examSlug);

  const filteredItems = analytics.reviewItems.filter((item) => {
    if (filter === 'incorrect') return !item.isCorrect && !item.isSkipped;
    if (filter === 'skipped') return item.isSkipped;
    if (filter === 'flagged') return item.isFlagged;
    if (filter === 'slow') return item.errorCategory === 'time_trap' || item.timeSpentMs / 1000 > item.targetSeconds * 1.5;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Layer 1 — Official-Rule Score & Readiness Hero with Faded Regional Photo */}
      <section className="relative overflow-hidden bg-[#0C192C] text-white rounded-lg p-6 sm:p-8 border border-white/10 shadow-sm">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden print:hidden">
          <img
            src={media.image}
            alt=""
            className="w-full h-full object-cover opacity-35 photo-fade-right"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, #0C192C 0%, rgba(12,25,44,0.95) 45%, rgba(12,25,44,0.68) 100%)',
            }}
          />
          <TopographicContourBg tone="dark" className="absolute inset-0 w-full h-full opacity-50" />
        </div>

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border ${
                  analytics.passed
                    ? 'bg-emerald-950/90 text-emerald-300 border-emerald-700'
                    : 'bg-red-950/90 text-red-300 border-red-700'
                }`}
              >
                {analytics.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {analytics.passed ? 'PROJECTED PASS' : 'BELOW PASS THRESHOLD'}
              </span>
              <span className={`px-2.5 py-1 rounded text-xs font-semibold border ${tier.badge}`}>
                {tier.label}
              </span>
              <span className="px-2.5 py-1 rounded text-[11px] font-mono bg-white/10 text-slate-200 uppercase">
                {analytics.mode.replace('_', ' ')} mode
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.02em]">
              {analytics.examTitle}
            </h1>
            <p className="text-sm text-slate-300">
              Official target pass mark: <strong className="text-white">{analytics.passThresholdPct}%</strong>
              {analytics.competencyMinPct !== null && (
                <>
                  {' '}
                  · Independent competency gate:{' '}
                  <strong className="text-amber-300">{analytics.competencyMinPct}% minimum in EVERY section</strong>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-5 bg-[#07101D]/85 backdrop-blur-xs border border-white/14 rounded-lg px-6 py-4 shrink-0">
            <div className="text-center">
              <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-slate-400 font-semibold">
                Final Score
              </span>
              <span className="text-4xl font-semibold font-mono tabular-nums text-white">
                <CountUpValue value={analytics.percentage} decimals={1} suffix="%" />
              </span>
              <span className="block text-xs text-slate-300 tabular-nums mt-0.5">
                {analytics.negativeMarking.enabled
                  ? `${analytics.adjustedScore} / ${analytics.maxScore} adj.`
                  : `${analytics.rawScore} / ${analytics.maxScore} correct`}
              </span>
            </div>
            <div className="h-12 w-px bg-white/15" />
            <div className="text-xs space-y-1.5 text-slate-300">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                <span>
                  Avg pace: <strong className="text-white tabular-nums">{analytics.pacing.avgSecondsPerQuestion}s/Q</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  Target: <strong className="text-white tabular-nums">{analytics.pacing.targetSecondsPerQuestion}s/Q</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  FSRS queued: <strong className="text-white tabular-nums">{analytics.fsrsScheduledCount} items</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Official-Style CBSA OTEE 4-Competency Pass Confirmation Banner */}
        {analytics.examSlug === 'cbsa-otee' && analytics.passed && analytics.failedCompetencyGates.length === 0 && (
          <div className="relative mt-5 rounded-md bg-emerald-950/85 border border-emerald-700/80 p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-emerald-100 space-y-1.5">
              <p className="font-semibold text-white">
                CBSA OTEE Competency Pass Standard Met (≥ 60% Achieved in Every Competency)
              </p>
              <p>
                Mirrors the official CBSA Officer Trainee Entrance Exam requirement: you met the 60% minimum pass mark
                independently across all evaluated competencies:
              </p>
              <div className="flex flex-wrap gap-2 pt-0.5">
                {analytics.competencies.map((c) => (
                  <span
                    key={c.competency}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-900/70 border border-emerald-700/70 text-[11px] font-mono text-emerald-200"
                  >
                    ✓ {c.competency} ({c.percentage}%)
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Critical CBSA OTEE Independent Competency Gate Warning */}
        {analytics.failedCompetencyGates.length > 0 && (
          <div className="relative mt-5 rounded-md bg-red-950/85 border border-red-700/80 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-red-100">
              <p className="font-semibold text-white">
                Independent Competency Gate Failed ({analytics.competencyMinPct}% Minimum Required in Each):
              </p>
              <p className="mt-0.5">
                You fell below {analytics.competencyMinPct}% in:{' '}
                <strong>{analytics.failedCompetencyGates.join(', ')}</strong>. On the official CBSA OTEE, failing even
                one competency removes you from the selection process and triggers a mandatory 1-year retest waiting
                period (early retakes void new results and reset the 1-year clock).
              </p>
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="relative mt-6 pt-5 border-t border-white/12 flex flex-wrap items-center gap-3 print:hidden">
          {!isDemo ? (
            <>
              {analytics.fsrsScheduledCount > 0 && (
                <Link
                  to={`/exam-run/${analytics.examSlug}?mode=weak_drill`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white text-sm font-medium"
                >
                  <Brain className="w-4 h-4" />
                  Launch FSRS Weak-Spot Drill ({analytics.fsrsScheduledCount} Items)
                </Link>
              )}
              <Link
                to={`/exam-run/${analytics.examSlug}?mode=exam`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white/10 hover:bg-white/16 text-white text-sm font-medium border border-white/18"
              >
                <RotateCcw className="w-4 h-4" />
                Retake Timed Exam
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 text-sm font-medium"
              >
                Back to My Portal
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 text-sm font-medium cursor-pointer print:hidden"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </>
          ) : (
            <>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-red-700 text-white text-sm font-semibold"
              >
                <Award className="w-4 h-4" />
                Unlock Full Canadian Exam Simulator ($49 CAD)
              </Link>
              {onRetake && (
                <button
                  type="button"
                  onClick={onRetake}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold border border-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry Free Demo
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {/* Layer 2, 3, 4 — Diagnostic Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Layer 2: Competency Heatmap */}
        <SlideReveal from="left" distance={20} className="lg:col-span-2 civic-card rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-[#0C192C]">Competency Mastery Heatmap</h2>
            <span className="text-xs text-slate-500">Sorted weakest → strongest</span>
          </div>

          <div className="space-y-4">
            {analytics.competencies.map((comp, idx) => {
              const barColor =
                !comp.gatePassed || comp.status === 'critical'
                  ? 'bg-[#B4232C]'
                  : comp.status === 'developing'
                  ? 'bg-amber-500'
                  : 'bg-emerald-700';
              return (
                <div key={comp.competency} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="flex items-center gap-2 font-semibold text-[#0C192C]">
                      <span>{comp.competency}</span>
                      {comp.gateMinPct !== null && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            comp.gatePassed
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {comp.gatePassed ? `Gate ≥${comp.gateMinPct}% Passed` : `Gate <${comp.gateMinPct}% FAILED`}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="text-slate-500">
                        {comp.avgSeconds}s / {comp.targetSeconds}s target
                      </span>
                      <span className="font-mono font-semibold text-[#0C192C]">
                        {comp.correct}/{comp.total} ({comp.percentage}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded bg-[#F7F6F2] overflow-hidden">
                    <AnimatedBar
                      axis="x"
                      pct={Math.max(4, comp.percentage)}
                      delay={idx * 0.09}
                      className={`rounded ${barColor}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SlideReveal>

        {/* Layer 3 & 4: Pacing, Negative Marking & Memory Forensic Profile */}
        <SlideReveal from="right" distance={20} delay={0.1} className="space-y-5">
          {/* Pacing & Error Root-Cause Breakdown */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
              Pacing &amp; Root-Cause Errors
            </h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5">
                <span className="block font-mono text-xl font-extrabold text-amber-900 tabular-nums">
                  {analytics.pacing.timeTrapCount}
                </span>
                <span className="text-[11px] font-semibold text-amber-800">Time Traps</span>
              </div>
              <div className="rounded-xl bg-red-50 border border-red-200 p-2.5">
                <span className="block font-mono text-xl font-extrabold text-red-900 tabular-nums">
                  {analytics.pacing.rushedErrorCount}
                </span>
                <span className="text-[11px] font-semibold text-red-800">Rushed</span>
              </div>
              <div className="rounded-xl bg-slate-100 border border-slate-200 p-2.5">
                <span className="block font-mono text-xl font-extrabold text-slate-900 tabular-nums">
                  {analytics.pacing.knowledgeErrorCount}
                </span>
                <span className="text-[11px] font-semibold text-slate-700">Distractors</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Total elapsed: <strong>{Math.floor(analytics.pacing.totalElapsedSeconds / 60)}m {analytics.pacing.totalElapsedSeconds % 60}s</strong>.{' '}
              {analytics.pacing.paceStatus === 'too_slow'
                ? 'Your average speed exceeded official target pace — try turning on Per-Question Auto-Advance drills.'
                : analytics.pacing.paceStatus === 'rushed'
                ? 'You moved rapidly but incurred rushed errors — slow down slightly to catch single-word distractors.'
                : 'Your pacing is well aligned with official Canadian test constraints.'}
            </p>
          </section>

          {/* OACP Negative Marking Diagnostic */}
          <section
            className={`rounded-2xl p-5 border space-y-2 ${
              analytics.negativeMarking.enabled
                ? 'bg-amber-50/70 border-amber-200'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              {analytics.negativeMarking.enabled ? 'Negative-Marking Cost Analysis' : 'Guessing Strategy'}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{analytics.negativeMarking.advice}</p>
            {analytics.negativeMarking.enabled && (
              <div className="text-xs font-mono text-slate-800 pt-1">
                Raw: {analytics.negativeMarking.rawPercentage}% · Penalty: −{analytics.negativeMarking.pointsLostToGuessing} pts · Adjusted: {analytics.negativeMarking.adjustedPercentage}%
              </div>
            )}
          </section>

          {/* Memory Forensic Profile (if memory questions were included) */}
          {analytics.memoryProfile.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-900">
                <Eye className="w-4 h-4 text-[#B91C1C]" />
                Memory Recall Profile
              </div>
              <div className="space-y-2">
                {analytics.memoryProfile.map((b) => (
                  <div key={b.bucket} className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 font-medium">{b.bucket}</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {b.correct}/{b.total} ({b.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {analytics.workstyleConsistencyPct !== null && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5 shadow-xs">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Workstyle Consistency Index
              </h3>
              <p className="font-mono text-2xl font-extrabold text-[#0B1628]">
                {analytics.workstyleConsistencyPct}%
              </p>
              <p className="text-xs text-slate-600">
                Measures alignment across paired direct and reverse-keyed behavioral integrity statements.
              </p>
            </section>
          )}
        </SlideReveal>
      </div>

      {/* Layer 5 — UWorld-Grade Question-by-Question Review & Re-Unlocked Memory Stimuli */}
      <SlideReveal from="bottom" distance={20}>
        <section className="civic-card rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Question-by-Question Review &amp; Distractor Breakdowns
            </h2>
            <p className="text-xs text-slate-500">
              Locked memory images, study booklets, and crime-scene frames are re-unlocked here so you can verify what you missed.
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {(
              [
                ['all', `All (${analytics.reviewItems.length})`],
                ['incorrect', `Wrong (${analytics.reviewItems.filter((i) => !i.isCorrect && !i.isSkipped).length})`],
                ['skipped', `Skipped (${analytics.reviewItems.filter((i) => i.isSkipped).length})`],
                ['flagged', `Flagged (${analytics.reviewItems.filter((i) => i.isFlagged).length})`],
                ['slow', 'Slow'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  filter === key
                    ? 'bg-[#0B1628] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No questions match this filter.</p>
          ) : (
            filteredItems.map((item, idx) => (
              <ReviewCard
                key={item.questionId}
                item={item}
                index={item.questionNumber ?? idx + 1}
                expanded={expandedId === item.questionId}
                onToggle={() => setExpandedId((cur) => (cur === item.questionId ? null : item.questionId))}
              />
            ))
          )}
        </div>
      </section>
      </SlideReveal>
    </div>
  );
}

function ReviewCard({
  item,
  index,
  expanded,
  onToggle,
}: {
  item: ReviewQuestionItem;
  index: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const spentSec = Math.round(item.timeSpentMs / 100) / 10;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-4 py-3.5 bg-slate-50 hover:bg-slate-100/80 flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          {item.isCorrect ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : item.isSkipped ? (
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="text-slate-500">Q{index}</span>
              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                {item.competencyTag}
              </span>
              <span className="text-slate-500">{item.subSkillTag}</span>
              {item.isFlagged && (
                <span className="inline-flex items-center gap-1 text-amber-700">
                  <Flag className="w-3 h-3" /> Flagged
                </span>
              )}
              {item.errorCategory === 'time_trap' && (
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">Time Trap</span>
              )}
              {item.errorCategory === 'rushed_error' && (
                <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-900">Rushed</span>
              )}
            </div>
            <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
              {item.prompt.replace(/\*\*|\*/g, '').replace(/\n+/g, ' ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono text-slate-500 tabular-nums hidden sm:inline">
            {spentSec}s / {item.targetSeconds}s
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </div>
      </button>

      {expanded && (
        <div className="p-5 bg-white border-t border-slate-200 space-y-4">
          <p className="text-sm text-slate-900 whitespace-pre-line font-medium leading-relaxed">
            <RichText text={item.prompt} />
          </p>

          {/* Re-unlock visual maps/tables */}
          {item.visualData && <QuestionVisualRenderer visual={item.visualData} />}

          {/* Re-unlock locked memory stimulus for learning! */}
          {item.stimulus && (
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
                <Eye className="w-3.5 h-3.5" /> Re-Unlocked Memory Reference
              </span>
              {item.stimulus.kind === 'mugshot_lineup' && <RcmpSuspectLineupSvg stimulus={item.stimulus} />}
              {item.stimulus.kind === 'study_booklet' && item.stimulus.cards && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {item.stimulus.cards.map((card) => (
                    <div key={card.heading} className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
                      <p className="font-bold text-slate-900">{card.heading}</p>
                      {card.fields.map((f) => (
                        <p key={f.label} className="text-slate-700">
                          <strong>{f.label}:</strong> {f.value}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
              {item.stimulus.kind === 'play_once_storyboard' && item.stimulus.frames && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {item.stimulus.frames.map((f) => (
                    <EthosCrimeFrameSvg
                      key={f.sceneKey}
                      sceneKey={f.sceneKey}
                      timestamp={f.timestamp}
                      caption={f.caption}
                      cameraLabel={f.cameraLabel}
                      badgeText={f.badgeText}
                      accentColor={f.accentColor}
                      detailChips={f.detailChips}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Options + Distractor Rationales */}
          <div className="space-y-2">
            {item.options.map((opt) => {
              const isCorrectOpt = item.correctAnswer.split('|').includes(opt.id);
              const isUserOpt = item.selectedAnswer?.split('|').includes(opt.id) ?? false;
              const rationale = item.distractorRationales[opt.id];

              return (
                <div
                  key={opt.id}
                  className={`rounded-xl border p-3 text-xs sm:text-sm ${
                    isCorrectOpt
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : isUserOpt
                      ? 'bg-red-50 border-red-300 text-red-950'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 font-semibold">
                    <span>
                      <span className="font-mono mr-2">{opt.id}.</span>
                      {opt.label}
                    </span>
                    <span className="text-[11px] uppercase shrink-0">
                      {isCorrectOpt && '✓ Correct'}
                      {!isCorrectOpt && isUserOpt && '✕ Your Choice'}
                    </span>
                  </div>
                  {rationale && (
                    <p className="mt-1 text-xs opacity-90 pl-6">{rationale}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#0B1628] text-slate-100 p-4 text-xs sm:text-sm leading-relaxed">
            <span className="font-bold text-emerald-300 uppercase text-[11px] tracking-wider block mb-1">
              Official Rationale &amp; Exam Takeaway
            </span>
            <RichText text={item.explanation} className="[&_strong]:text-white [&_code]:bg-slate-800 [&_code]:text-amber-300 [&_code]:border-slate-700" />
          </div>
        </div>
      )}
    </div>
  );
}
