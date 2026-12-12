import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Lock, Target } from 'lucide-react';
import { BRAND, formatCAD } from '../../shared/brand';
import type { ExamSummaryDTO } from '../../shared/types';
import {
  EASE_EDITORIAL,
  MaskReveal,
  ParallaxBackdrop,
  SlideReveal,
  StaggerGroup,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import {
  CanadaCorridorMapSvg,
  CompetencyGateSchematicSvg,
  FsrsCurveSchematicSvg,
  getExamMedia,
  MemoryLockSchematicSvg,
  TopographicContourBg,
} from '../components/svg/BrandVectors';
import { apiRequest } from '../lib/api';

export function LandingPage() {
  const [exams, setExams] = useState<ExamSummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [miniChoice, setMiniChoice] = useState<'YES' | 'NO' | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<{ exams: ExamSummaryDTO[] }>('/api/exams', { signal: controller.signal })
      .then((res) => setExams(res.exams))
      .catch(() => {
        // handled cleanly with empty state
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  // Intentional editorial balance for 5 exams: 2 flagship cards on top + 3 cards below (zero dead orphan slot)
  const featuredExams = exams.slice(0, 2);
  const secondaryExams = exams.slice(2);

  return (
    <div>
      {/* HERO — Focused Canadian Applicant Studying at Dusk + Vast Breathing Room */}
      <section className="relative overflow-hidden bg-[#0C192C] text-white min-h-[86svh] sm:min-h-[90svh] flex flex-col justify-between">
        {/* Scroll-linked subtle parallax atmospheric portrait of a focused student studying at blue-hour dusk */}
        <ParallaxBackdrop intensity={44}>
          <img
            src="/images/hero-student-focus.webp"
            alt="Focused Canadian applicant studying for entrance exams at a dusk desk overlooking city lights"
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-[70%_20%] sm:object-[right_22%] opacity-88 photo-fade-right"
          />
        </ParallaxBackdrop>

        {/* Directional atmospheric dissolve — keeps student portrait sharp on right while guaranteeing crisp text contrast */}
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{
            background:
              'linear-gradient(100deg, #0C192C 0%, rgba(12,25,44,0.92) 34%, rgba(12,25,44,0.44) 60%, rgba(12,25,44,0.12) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44 pointer-events-none select-none"
          style={{
            background: 'linear-gradient(to top, #0C192C 0%, rgba(12,25,44,0.65) 45%, rgba(12,25,44,0) 100%)',
          }}
        />
        <TopographicContourBg tone="dark" className="absolute inset-0 w-full h-full opacity-55" />

        {/* Main Centerpiece — Strictly 4 Restrained Elements (Zero Clutter) */}
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-12 relative flex-1 flex flex-col justify-center">
          <div className="max-w-2xl space-y-6 sm:space-y-7">
            <SlideReveal immediate from="left" distance={14} duration={0.5} delay={0.05}>
              <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.16em] text-slate-300">
                <span className="w-6 h-px bg-[#B4232C] shrink-0" aria-hidden="true" />
                <span>Canada · Public-Safety Exam Prep</span>
              </div>
            </SlideReveal>

            <MaskReveal immediate delay={0.12} duration={0.72}>
              <h1 className="font-display text-[42px] sm:text-6xl lg:text-[72px] font-medium tracking-[-0.03em] leading-[1.03] text-white">
                Prepare under real Canadian exam pressure.
              </h1>
            </MaskReveal>

            <SlideReveal immediate from="bottom" distance={14} delay={0.24} duration={0.58}>
              <p className="text-[15px] sm:text-lg text-slate-300/95 leading-relaxed max-w-lg">
                Timed simulations, locked visual recall, and six-layer scorecards for OACP, CBSA, RCMP, APCAT, and
                ETHOS.
              </p>
            </SlideReveal>

            <SlideReveal immediate from="bottom" distance={12} delay={0.34} duration={0.55}>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 sm:items-center">
                <Link
                  to="/demo"
                  className="tactile-btn inline-flex items-center justify-center px-7 py-3.5 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white font-medium text-sm sm:text-[15px]"
                >
                  Try Free Demo
                </Link>
                <Link
                  to="/pricing"
                  className="tactile-btn inline-flex items-center justify-center px-7 py-3.5 rounded-md bg-white/8 hover:bg-white/14 border border-white/20 text-white font-medium text-sm sm:text-[15px] backdrop-blur-xs"
                >
                  Pricing — From {formatCAD(BRAND.singleDefaultPriceCents)} CAD
                </Link>
              </div>
            </SlideReveal>
          </div>
        </div>

        {/* Quiet Architectural Bottom Horizon Line */}
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-6 lg:px-8 pb-7 pt-5 relative">
          <div className="border-t border-white/12 pt-5 flex items-center justify-between gap-4 text-[11px] font-mono text-slate-400">
            <span className="tracking-wide">5 Canadian Formats · One-Time CAD Access</span>
            <a
              href="#live-preview"
              className="hidden sm:inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
            >
              <span className="uppercase tracking-[0.16em]">Scroll</span>
              <span className="w-px h-4 bg-white/35 block" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* DEDICATED SPACIOUS INTERACTIVE LIVE SPECIMEN BAND (Moved cleanly out of the Hero!) */}
      <section
        id="live-preview"
        className="scroll-mt-20 border-b border-[#0C192C]/10 bg-[#EFEDE6]/55 py-14 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <SlideReveal from="left" distance={22} className="lg:col-span-6 space-y-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B4232C]">
                Interactive Preview · Zero Signup
              </p>
              <MaskReveal delay={0.06}>
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.1] text-[#0C192C]">
                  Test a live OACP question in ten seconds.
                </h2>
              </MaskReveal>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                Failing the CBSA OTEE triggers a <strong className="font-semibold text-[#0C192C]">365-day ban</strong>;
                failing the Ontario OACP SSPO costs a{' '}
                <strong className="font-semibold text-[#0C192C]">10-month wait</strong>. See how our timed negative-marking
                engine catches subtle traps before exam day.
              </p>

              <div className="pt-3 grid grid-cols-3 gap-5 border-t border-[#0C192C]/10">
                <div>
                  <span className="font-display text-2xl font-medium text-[#0C192C] block">5 Exams</span>
                  <span className="text-xs text-slate-500">Provincial &amp; Federal</span>
                </div>
                <div>
                  <span className="font-display text-2xl font-medium text-[#0C192C] block">9 Engines</span>
                  <span className="text-xs text-slate-500">MCQ, Memory, CCTV</span>
                </div>
                <div>
                  <span className="font-display text-2xl font-medium text-[#0C192C] block">6 Layers</span>
                  <span className="text-xs text-slate-500">Score &amp; FSRS Report</span>
                </div>
              </div>

              {/* Subtle Editorial Student Focus Vignette */}
              <div className="pt-2 flex items-center gap-4">
                <img
                  src="/images/student-timed-sprint.webp"
                  alt="Candidate focused on timed practice drills on her laptop"
                  width={1000}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="w-20 h-16 rounded-md object-cover object-top border border-[#0C192C]/12 shrink-0"
                />
                <p className="text-xs text-slate-600 leading-relaxed">
                  Built for real test-day composure: train your pacing, reading accuracy, and locked observation recall
                  from home on any laptop or mobile browser.
                </p>
              </div>
            </SlideReveal>

            {/* Clean, Spacious 1-Click Live OACP Challenge */}
            <SlideReveal from="right" distance={22} delay={0.1} className="lg:col-span-6">
              <div className="bg-[#0C192C] text-white border border-[#0C192C]/15 rounded-lg p-6 sm:p-7 shadow-lg space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-red-300">
                    Try 1 Live OACP Question
                  </span>
                  <span className="font-mono text-[11px] text-slate-300 tabular-nums">Target Pace: 12s</span>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Section A — Incident Report Spelling</p>
                  <p className="text-sm text-slate-100 mt-1">Is this police-report word spelled correctly?</p>
                  <p className="mt-3 font-mono text-2xl font-semibold tracking-[0.06em] text-white bg-[#07101D] border border-white/10 rounded-md px-4 py-3.5 text-center">
                    &ldquo;ALLEDGEDLY&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMiniChoice('YES')}
                    className={`tactile-btn py-2.5 px-3 rounded-md border text-xs font-semibold cursor-pointer ${
                      miniChoice === 'YES'
                        ? 'bg-[#B4232C] border-[#B4232C] text-white'
                        : 'bg-white/6 border-white/15 text-slate-100 hover:bg-white/12'
                    }`}
                  >
                    Yes — Correct
                  </button>
                  <button
                    type="button"
                    onClick={() => setMiniChoice('NO')}
                    className={`tactile-btn py-2.5 px-3 rounded-md border text-xs font-semibold cursor-pointer ${
                      miniChoice === 'NO'
                        ? 'bg-emerald-800 border-emerald-500 text-white'
                        : 'bg-white/6 border-white/15 text-slate-100 hover:bg-white/12'
                    }`}
                  >
                    No — Misspelled
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {miniChoice && (
                    <motion.div
                      key={miniChoice}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                      className={`rounded-md p-3.5 text-xs leading-relaxed border ${
                        miniChoice === 'NO'
                          ? 'bg-emerald-950/80 border-emerald-700/70 text-emerald-100'
                          : 'bg-red-950/80 border-red-700/70 text-red-100'
                      }`}
                    >
                      {miniChoice === 'NO' ? (
                        <p>
                          <strong className="text-white">Spot on.</strong> Correct spelling is{' '}
                          <strong className="text-white">Allegedly</strong> (no &ldquo;d&rdquo; before &ldquo;g&rdquo;).
                          Try the full 5-question sample simulator with a locked visual memory test next.
                        </p>
                      ) : (
                        <p>
                          <strong className="text-white">Negative-marking trap (−0.25 pts on SSPO).</strong> There is
                          no &ldquo;d&rdquo; — correct spelling is <strong className="text-white">Allegedly</strong>.
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </SlideReveal>
          </div>
        </div>
      </section>

      {/* NATIONAL TESTING CORRIDOR + 5 CANADIAN EXAM EDITIONS */}
      <section id="exams" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
          <div className="lg:col-span-6 space-y-2">
            <SlideReveal from="left" distance={16}>
              <p className="text-xs font-semibold text-[#B4232C]">Calibrated to Official Canadian Formats</p>
            </SlideReveal>
            <MaskReveal delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0C192C]">
                Choose your Canadian entrance exam
              </h2>
            </MaskReveal>
          </div>
          <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <CanadaCorridorMapSvg className="w-full max-w-lg h-auto opacity-95" />
            <SlideReveal from="right" distance={14} delay={0.12}>
              <Link
                to="/pricing"
                className="text-sm font-semibold text-[#0C192C] hover:text-[#B4232C] underline underline-offset-4 decoration-[#0C192C]/25 hover:decoration-[#B4232C] shrink-0 transition-colors"
              >
                All 5 Exams for {formatCAD(BRAND.bundlePriceCents)} CAD
              </Link>
            </SlideReveal>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-96 rounded-lg bg-[#0C192C]/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Row: 2 Flagship Exams — Staggered Slide-Up Reveal */}
            <StaggerGroup stagger={0.1} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredExams.map((exam) => (
                <StaggerItem key={exam.id} distance={26}>
                  <ExamEditorialCard exam={exam} featured />
                </StaggerItem>
              ))}
            </StaggerGroup>

            {/* Bottom Row: 3 Regional & Federal Exams — Staggered Slide-Up Reveal */}
            <StaggerGroup stagger={0.09} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {secondaryExams.map((exam) => (
                <StaggerItem key={exam.id} distance={26}>
                  <ExamEditorialCard exam={exam} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        )}
      </section>

      {/* HUMAN EDITORIAL STORY — Why First-Attempt Preparation Matters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-2xl space-y-2 mb-10">
          <SlideReveal from="left" distance={16}>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B4232C]">
              Why Calibrated Preparation Matters
            </p>
          </SlideReveal>
          <MaskReveal delay={0.06}>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0C192C]">
              Built for the moment your passing result appears.
            </h2>
          </MaskReveal>
          <SlideReveal from="bottom" distance={12} delay={0.12}>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Canadian law enforcement and border entrance tests rarely fail applicants for lack of intelligence — they
              eliminate unprepared candidates through strict clocks, negative marking, and locked memory windows.
            </p>
          </SlideReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Flagship Human Photo — Radiant Graduate Passing Result */}
          <SlideReveal from="left" distance={24} className="lg:col-span-7 flex">
            <article className="civic-card editorial-card-hover rounded-lg overflow-hidden w-full flex flex-col justify-between group">
              <div className="relative flex-1 min-h-[280px] sm:min-h-[360px] overflow-hidden bg-[#0C192C]">
                <img
                  src="/images/student-pass-celebration.webp"
                  alt="Smiling young Canadian woman celebrating passing her career entrance exam at a sunlit oak desk"
                  width={1440}
                  height={810}
                  loading="lazy"
                  decoding="async"
                  className="editorial-photo-zoom w-full h-full object-cover object-[center_22%]"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
                  style={{
                    background: 'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.6) 42%, transparent 100%)',
                  }}
                />
              </div>
              <div className="px-6 sm:px-8 pt-2 pb-7 space-y-2">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#B4232C]">
                  01 · Pass On Your First Sitting
                </span>
                <h3 className="font-display text-2xl sm:text-[26px] font-medium text-[#0C192C] leading-snug">
                  Avoid the 10-month OACP wait and 365-day CBSA ban.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  One failed competency can defer an entire recruitment cycle by a year. Practicing under real exam
                  timing lets you verify your readiness across every competency gate before test day arrives.
                </p>
              </div>
            </article>
          </SlideReveal>

          {/* Stacked Right Pair — Collaborative Study & Confident Future */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <SlideReveal from="right" distance={24} delay={0.08} className="flex-1 flex">
              <article className="civic-card editorial-card-hover rounded-lg overflow-hidden w-full flex flex-col justify-between group">
                <div className="relative h-48 sm:h-52 overflow-hidden bg-[#0C192C]">
                  <img
                    src="/images/students-collaborating-study.webp"
                    alt="Two Canadian applicants studying practice notebooks and laptops together in a sunlit limestone library"
                    width={1440}
                    height={810}
                    loading="lazy"
                    decoding="async"
                    className="editorial-photo-zoom w-full h-full object-cover object-[center_22%]"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.55) 45%, transparent 100%)',
                    }}
                  />
                </div>
                <div className="px-6 pt-1 pb-6 space-y-1.5">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#B4232C]">
                    02 · Disciplined Daily Drills
                  </span>
                  <h3 className="font-display text-xl font-medium text-[#0C192C]">
                    Turn speed pressure into calm routine.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Rehearse 28-second spelling sprints, cargo manifest screening, and locked visual recall until every
                    question type feels familiar.
                  </p>
                </div>
              </article>
            </SlideReveal>

            <SlideReveal from="right" distance={24} delay={0.16} className="flex-1 flex">
              <article className="civic-card editorial-card-hover rounded-lg overflow-hidden w-full flex flex-col justify-between group">
                <div className="relative h-48 sm:h-52 overflow-hidden bg-[#0C192C]">
                  <img
                    src="/images/student-confident-future.webp"
                    alt="Confident smiling Canadian woman walking along a sunlit civic limestone walkway carrying a leather portfolio"
                    width={1440}
                    height={810}
                    loading="lazy"
                    decoding="async"
                    className="editorial-photo-zoom w-full h-full object-cover object-[center_18%]"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.55) 45%, transparent 100%)',
                    }}
                  />
                </div>
                <div className="px-6 pt-1 pb-6 space-y-1.5">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#B4232C]">
                    03 · Step Forward Prepared
                  </span>
                  <h3 className="font-display text-xl font-medium text-[#0C192C]">
                    Walk into test day with measurable proof.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Track readiness trends, review distractor rationales, and close weak spots with automated FSRS
                    spaced-repetition drills.
                  </p>
                </div>
              </article>
            </SlideReveal>
          </div>
        </div>
      </section>

      {/* PRECISION SIMULATOR MECHANICS — Alternating Directional Slide + Live Animated SVG Schematics */}
      <section className="relative overflow-hidden bg-[#EFEDE6]/70 border-y border-[#0C192C]/10 py-20">
        <TopographicContourBg tone="light" className="absolute inset-0 w-full h-full opacity-90" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative space-y-16">
          <div className="max-w-2xl space-y-2.5">
            <SlideReveal from="left" distance={16}>
              <p className="text-xs font-semibold text-[#B4232C]">Engineered for Authentic Exam Mechanics</p>
            </SlideReveal>
            <MaskReveal delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0C192C]">
                Not a static PDF quiz — a calibrated Canadian exam simulator.
              </h2>
            </MaskReveal>
            <SlideReveal from="bottom" distance={14} delay={0.14}>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every module reproduces the exact timing constraints, memory lockouts, and scoring rules that eliminate
                unprepared applicants on official test day.
              </p>
            </SlideReveal>
          </div>

          {/* 3 Custom Architectural Schematic Plates with Opposing Directional Slide Reveals */}
          <div className="space-y-10">
            {/* Row 1 */}
            <div className="civic-card rounded-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
              <SlideReveal from="left" distance={26} className="lg:col-span-5 space-y-3">
                <span className="font-mono text-xs font-semibold text-[#B4232C]">01 · OBSERVATION &amp; RECALL</span>
                <h3 className="font-display text-2xl font-medium text-[#0C192C]">
                  Locked timed memory windows &amp; play-once crime scenes
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Study RCMP suspect lineups, Alberta APCAT briefing booklets, and BC ETHOS four-frame CCTV sequences
                  under strict countdown timers. Once time expires, the visual seals permanently until post-exam review.
                </p>
              </SlideReveal>
              <SlideReveal from="right" distance={26} delay={0.1} className="lg:col-span-7">
                <MemoryLockSchematicSvg />
              </SlideReveal>
            </div>

            {/* Row 2 */}
            <div className="civic-card rounded-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
              <SlideReveal from="left" distance={26} delay={0.1} className="lg:col-span-7 order-2 lg:order-1">
                <CompetencyGateSchematicSvg />
              </SlideReveal>
              <SlideReveal from="right" distance={26} className="lg:col-span-5 order-1 lg:order-2 space-y-3">
                <span className="font-mono text-xs font-semibold text-[#B4232C]">02 · OFFICIAL SCORING RULES</span>
                <h3 className="font-display text-2xl font-medium text-[#0C192C]">
                  OACP negative-marking &amp; CBSA 60% competency pass gates
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Automatically calculates exact points lost to blind guessing on OACP SSPO (−0.25 per wrong mark) and
                  flags immediately if any individual CBSA OTEE section dips below the mandatory 60% threshold.
                </p>
              </SlideReveal>
            </div>

            {/* Row 3 */}
            <div className="civic-card rounded-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
              <SlideReveal from="left" distance={26} className="lg:col-span-5 space-y-3">
                <span className="font-mono text-xs font-semibold text-[#B4232C]">03 · ADAPTIVE MASTERY LOOP</span>
                <h3 className="font-display text-2xl font-medium text-[#0C192C]">
                  FSRS spaced-repetition drills for missed &amp; slow items
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Every incorrect answer and over-budget time trap is automatically queued into a spaced-repetition
                  Weak-Spot Drill, paired with UWorld-style explanations beneath every distractor option A through D.
                </p>
              </SlideReveal>
              <SlideReveal from="right" distance={26} delay={0.1} className="lg:col-span-7">
                <FsrsCurveSchematicSvg />
              </SlideReveal>
            </div>
          </div>

          {/* 3 Supporting Capabilities — Staggered Editorial Index */}
          <StaggerGroup stagger={0.09} className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
            {[
              {
                title: '50/50 split-screen maps & manifests',
                body: 'Inspect interactive Ontario one-way street grids, 2D/3D spatial cube nets, and clickable CBSA cargo manifest tables side by side with the question stem.',
              },
              {
                title: 'Section clock + auto-advance speed drill',
                body: 'Switch between official section countdowns (28s/Q SSPO, 5-minute RCMP language bursts) and per-question Auto-Advance pacing to build composure under pressure.',
              },
              {
                title: 'Print-ready 6-layer readiness scorecards',
                body: 'Re-inspect locked memory visuals after submission, filter by wrong/skipped/slow items, and export clean PDF scorecards to track your readiness progression.',
              },
            ].map((cap) => (
              <StaggerItem key={cap.title} distance={20} className="pt-4 border-t border-[#0C192C]/15 space-y-2">
                <h3 className="text-base font-semibold text-[#0C192C]">{cap.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{cap.body}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* CLOSING INVITATION — Scroll-Parallax Relaxed Graduate Editorial Photography */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <SlideReveal from="bottom" distance={28}>
          <div className="relative overflow-hidden civic-card rounded-lg">
            <ParallaxBackdrop intensity={24}>
              <img
                src="/images/student-relaxed-graduate.webp"
                alt="Happy Canadian candidate relaxing with coffee beside her study binder and laptop after exam prep"
                width={1440}
                height={810}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-[72%_25%] sm:object-[right_22%] opacity-90 photo-fade-right"
              />
            </ParallaxBackdrop>
            <div
              className="absolute inset-0 pointer-events-none select-none"
              style={{
                background:
                  'linear-gradient(92deg, #FFFFFF 0%, rgba(255,255,255,0.97) 42%, rgba(255,255,255,0.56) 68%, rgba(255,255,255,0.08) 100%)',
              }}
            />

            <div className="relative px-7 py-12 sm:px-12 sm:py-16 max-w-2xl space-y-5">
              <p className="font-mono text-xs font-semibold text-[#B4232C] uppercase tracking-[0.08em]">
                Free Interactive Sample · No Credit Card Required
              </p>
              <MaskReveal delay={0.08}>
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.12] text-[#0C192C]">
                  Test your memory, patrol routing, and spelling speed right now.
                </h2>
              </MaskReveal>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Launch our live 5-question sample simulator featuring an authentic 25-second locked RCMP suspect BOLO
                memory window and a full 6-layer diagnostic breakdown.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/demo"
                  className="tactile-btn inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white font-medium text-sm"
                >
                  <Target className="w-4 h-4" aria-hidden="true" /> Launch Free Demo
                </Link>
                <Link
                  to="/register"
                  className="tactile-btn inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white font-medium text-sm"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" /> Create Account
                </Link>
              </div>
            </div>
          </div>
        </SlideReveal>
      </section>
    </div>
  );
}

/** Editorial Exam Card with softly faded regional photography, pointer zoom & hairline lift */
function ExamEditorialCard({ exam, featured = false }: { exam: ExamSummaryDTO; featured?: boolean }) {
  const media = getExamMedia(exam.slug);

  return (
    <article className="civic-card editorial-card-hover rounded-lg overflow-hidden h-full flex flex-col justify-between group">
      <div>
        {/* Softly Faded Regional Editorial Photography Header */}
        <div className={`relative overflow-hidden bg-[#0C192C] ${featured ? 'h-48 sm:h-52' : 'h-40'}`}>
          <img
            src={media.image}
            alt={media.alt}
            width={1200}
            height={675}
            loading="lazy"
            decoding="async"
            className="editorial-photo-zoom w-full h-full object-cover opacity-80"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.68) 18%, rgba(12,25,44,0.32) 62%, rgba(12,25,44,0.58) 100%)',
            }}
          />
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-semibold tracking-[0.08em] uppercase px-2.5 py-1 rounded bg-[#0C192C]/80 backdrop-blur-xs text-white border border-white/15">
              {exam.province}
            </span>
            {exam.hasAccess ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-900/90 text-emerald-100 text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
              </span>
            ) : (
              <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-white/95 text-[#0C192C] tabular-nums shadow-xs">
                {formatCAD(exam.priceCents)} CAD
              </span>
            )}
          </div>
        </div>

        {/* Card Content */}
        <div className="px-6 pt-2 pb-5">
          <p className="font-mono text-[10.5px] text-slate-500 tracking-wide">{media.coordinates}</p>
          <h3 className="font-display text-xl sm:text-[22px] font-medium text-[#0C192C] leading-snug mt-1">
            {exam.title}
          </h3>
          <p className="text-xs font-medium text-slate-500 mt-0.5">{exam.agency}</p>

          {/* Clean Hairline Specification Row */}
          <div className="mt-4 py-3 border-y border-[#0C192C]/10 grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">Official Format</span>
              <span className="font-semibold text-[#0C192C] tabular-nums mt-0.5 block">
                {exam.officialQuestionCount} Qs · {exam.officialDurationMinutes} min
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Retake Penalty</span>
              <span className="font-semibold text-[#B4232C] truncate block mt-0.5">{exam.retakeWaitLabel}</span>
            </div>
          </div>

          <ul className="mt-4 space-y-2 text-xs text-slate-700 leading-snug">
            {exam.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B4232C] shrink-0 mt-1.5" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 pb-6 pt-2 flex items-center gap-2.5">
        <Link
          to={`/exams/${exam.slug}`}
          className="tactile-btn flex-1 text-center px-4 py-2.5 rounded-md border border-[#0C192C]/18 text-[#0C192C] hover:bg-[#F7F6F2] text-xs font-semibold"
        >
          Exam Details
        </Link>
        {exam.hasAccess ? (
          <Link
            to={`/exam-run/${exam.slug}`}
            className="tactile-btn flex-1 text-center px-4 py-2.5 rounded-md bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold"
          >
            Start Exam
          </Link>
        ) : (
          <Link
            to={`/pricing?exam=${exam.slug}`}
            className="tactile-btn flex-1 text-center px-4 py-2.5 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-xs font-semibold"
          >
            Unlock Now
          </Link>
        )}
      </div>
    </article>
  );
}
