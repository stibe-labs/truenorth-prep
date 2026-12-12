import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, Eye, Play, ShieldCheck } from 'lucide-react';
import { formatCAD } from '../../shared/brand';
import type { ExamSummaryDTO, SectionType } from '../../shared/types';
import {
  MaskReveal,
  ParallaxBackdrop,
  SlideReveal,
  StaggerGroup,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import { getExamMedia, TopographicContourBg } from '../components/svg/BrandVectors';
import { apiRequest } from '../lib/api';

interface ExamDetailResp {
  exam: ExamSummaryDTO;
  sectionBlueprints: Array<{
    id: string;
    title: string;
    competencyKey: string;
    sectionType: SectionType;
    instructions: string;
    durationSeconds: number;
    studySeconds: number;
    questionCount: number;
  }>;
}

const SECTION_BADGE: Record<SectionType, string> = {
  standard: 'Timed Cognitive / MCQ',
  memory_image: 'Locked Visual Memory',
  memory_text: 'Locked Study Booklet',
  memory_video: 'Play-Once Crime Scene',
  workstyle: 'Likert Consistency',
};

export function ExamDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<ExamDetailResp | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    setError(null);
    apiRequest<ExamDetailResp>(`/api/exams/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setError(null);
        setData(res);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Exam not found');
      });
    return () => controller.abort();
  }, [slug]);

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="font-display text-3xl font-medium text-[#0C192C]">Exam Not Found</h1>
        <p className="text-sm text-slate-600">
          The Canadian exam package you requested does not exist or is no longer published.
        </p>
        <Link to="/" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#B4232C]">
          <ArrowLeft className="w-4 h-4" /> Back to All Exams
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 space-y-6 animate-pulse">
        <div className="h-64 rounded-lg bg-[#0C192C]/8" />
        <div className="h-64 rounded-lg bg-[#0C192C]/6" />
      </div>
    );
  }

  const { exam, sectionBlueprints } = data;
  const media = getExamMedia(exam.slug);

  return (
    <div>
      {/* Full-Bleed Atmospheric Faded Regional Header with Subtle Scroll Parallax */}
      <section className="relative overflow-hidden bg-[#0C192C] text-white border-b border-white/10">
        <ParallaxBackdrop intensity={36}>
          <img
            src={media.image}
            alt=""
            width={1200}
            height={675}
            fetchPriority="high"
            className="w-full h-full object-cover object-center opacity-55 photo-fade-right"
          />
        </ParallaxBackdrop>
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{
            background:
              'linear-gradient(96deg, #0C192C 0%, rgba(12,25,44,0.94) 44%, rgba(12,25,44,0.62) 78%, rgba(12,25,44,0.42) 100%)',
          }}
        />
        <TopographicContourBg tone="dark" className="absolute inset-0 w-full h-full opacity-65" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-10 sm:pb-14 relative space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Canadian Exams
          </Link>

          <div className="max-w-3xl space-y-3">
            <SlideReveal immediate from="left" distance={16} duration={0.45}>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-300">
                <span className="text-red-300 font-semibold">{exam.province}</span>
                <span className="text-slate-600">|</span>
                <span>{media.coordinates}</span>
                <span className="text-slate-600">|</span>
                <span className="text-amber-300">{exam.retakeWaitLabel}</span>
              </div>
            </SlideReveal>

            <MaskReveal immediate delay={0.08} duration={0.65}>
              <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.08] text-white">
                {exam.title}
              </h1>
            </MaskReveal>
            <SlideReveal immediate from="bottom" distance={14} delay={0.18}>
              <p className="text-sm font-medium text-slate-300">{exam.agency}</p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed pt-2">{exam.description}</p>
            </SlideReveal>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {exam.hasAccess ? (
              <>
                <Link
                  to={`/exam-run/${exam.slug}?mode=exam`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-sm transition-colors"
                >
                  <Play className="w-4 h-4" /> Start Real Timed Simulator
                </Link>
                <Link
                  to={`/exam-run/${exam.slug}?mode=practice`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white/10 hover:bg-white/16 text-white font-medium text-sm border border-white/20 transition-colors"
                >
                  Guided Practice Mode
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={`/pricing?exam=${exam.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white font-medium text-sm transition-colors"
                >
                  Unlock {exam.shortTitle} — {formatCAD(exam.priceCents)} CAD
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white/10 hover:bg-white/16 text-white font-medium text-sm border border-white/20 transition-colors"
                >
                  Try Free Sample First
                </Link>
              </>
            )}
          </div>

          {/* Architectural Specification Strip */}
          <div className="pt-6 border-t border-white/12 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
            <div>
              <span className="text-slate-400 block">Official Structure</span>
              <span className="font-mono text-base font-semibold text-white tabular-nums mt-0.5 block">
                {exam.officialQuestionCount} Qs / {exam.officialDurationMinutes}m
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Pass Cutoff</span>
              <span className="font-mono text-base font-semibold text-white tabular-nums mt-0.5 block">
                {exam.passThresholdPct}%
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Special Rule</span>
              <span className="text-sm font-semibold text-amber-300 mt-0.5 block">
                {exam.negativeMarkingPenalty > 0
                  ? `−${exam.negativeMarkingPenalty} Negative Marking`
                  : exam.competencyMinPct
                  ? `${exam.competencyMinPct}% Per-Competency Gate`
                  : 'Timed Memory & Recall'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">One-Time Access</span>
              <span className="font-mono text-base font-semibold text-white tabular-nums mt-0.5 block">
                {formatCAD(exam.priceCents)} / {exam.accessDays}d
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Section Blueprints */}
        <section className="space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#B4232C]">Syllabus &amp; Timing Architecture</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0C192C] mt-1">
              Simulator Sections &amp; Modules Included
            </h2>
          </div>

          <StaggerGroup stagger={0.08} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sectionBlueprints.map((sec, idx) => (
              <StaggerItem key={sec.id} distance={22}>
                <div className="civic-card editorial-card-hover rounded-lg p-6 h-full space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#0C192C]/8">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      MODULE {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#F7F6F2] border border-[#0C192C]/10 text-[11px] font-semibold text-[#0C192C]">
                      {sec.sectionType.startsWith('memory') && <Eye className="w-3 h-3 text-[#B4232C]" />}
                      {SECTION_BADGE[sec.sectionType]}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-medium text-[#0C192C]">{sec.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sec.instructions}</p>
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {Math.round(sec.durationSeconds / 60)} min limit
                    </span>
                    {sec.studySeconds > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#B4232C] font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {sec.studySeconds}s locked study phase
                      </span>
                    )}
                    <span className="font-mono text-slate-500">{sec.questionCount} calibrated items</span>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        {/* Post-Payment Deliverables Guarantee */}
        <SlideReveal from="bottom" distance={22}>
          <section className="civic-card rounded-lg p-6 sm:p-8 border-l-4 border-l-emerald-800 space-y-4">
          <div className="flex items-center gap-2 text-[#0C192C] font-display text-xl font-medium">
            <ShieldCheck className="w-5 h-5 text-emerald-800" />
            Included with your {exam.accessDays}-day paid access
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
            {[
              'Unlimited Real Timed Simulator & Guided Practice attempts',
              'Optional Per-Question Auto-Advance Speed Trainer',
              '6-Layer Diagnostic Scorecard + Competency Heatmap',
              'UWorld-grade step-by-step explanations & distractor breakdowns',
              'FSRS Spaced Repetition Weak-Spot Drill Generator',
              'No recurring subscriptions — one transparent CAD payment',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>
        </SlideReveal>
      </div>
    </div>
  );
}
