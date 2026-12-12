import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Brain, Clock, Layers, Lock, Play, ShieldAlert } from 'lucide-react';
import type {
  AttemptCheckpointDTO,
  AttemptMode,
  ExamSummaryDTO,
  PublicExamPackDTO,
} from '../../shared/types';
import { ExamEngine } from '../components/exam/ExamEngine';
import { SlideReveal } from '../components/motion/MotionPrimitives';
import { getExamMedia, TopographicContourBg } from '../components/svg/BrandVectors';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

interface SectionBlueprint {
  id: string;
  title: string;
  competencyKey: string;
  questionCount: number;
}

interface StartedSession {
  attempt: {
    id: string;
    mode: AttemptMode;
    autoAdvanceSeconds: number | null;
    negativeMarkingEnabled: boolean;
  };
  checkpoint?: AttemptCheckpointDTO | null;
  pack: PublicExamPackDTO;
}

export function ExamRunnerPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, state } = useAuth();

  const urlMode = searchParams.get('mode');
  const resumeAttemptId = searchParams.get('resume');

  const [exam, setExam] = useState<ExamSummaryDTO | null>(null);
  const [sections, setSections] = useState<SectionBlueprint[]>([]);
  const [mode, setMode] = useState<'exam' | 'practice' | 'weak_drill'>(
    urlMode === 'practice' || urlMode === 'weak_drill' ? urlMode : 'exam'
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [autoAdvanceSec, setAutoAdvanceSec] = useState<number | null>(null);
  const [negMarking, setNegMarking] = useState<boolean>(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<StartedSession | null>(null);

  // Always reset active session & sync mode when slug, mode, or resume param changes
  useEffect(() => {
    setSession(null);
    setSelectedSectionId('');
    if (urlMode === 'practice' || urlMode === 'weak_drill' || urlMode === 'exam') {
      setMode(urlMode);
    }
  }, [slug, urlMode, resumeAttemptId]);

  useEffect(() => {
    if (state.status === 'guest') {
      navigate(`/login?next=${encodeURIComponent(`/exam-run/${slug}`)}`);
      return;
    }
    if (!slug || state.status !== 'authenticated') return;

    const controller = new AbortController();
    setError(null);

    if (resumeAttemptId) {
      apiRequest<StartedSession>(`/api/attempts/${encodeURIComponent(resumeAttemptId)}/resume`, {
        signal: controller.signal,
      })
        .then((res) => {
          if (controller.signal.aborted) return;
          setSession(res);
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          setError(err instanceof Error ? err.message : 'Unable to resume attempt.');
        });
      return () => controller.abort();
    }

    apiRequest<{ exam: ExamSummaryDTO; sectionBlueprints: SectionBlueprint[] }>(
      `/api/exams/${encodeURIComponent(slug)}`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (controller.signal.aborted) return;
        setExam(res.exam);
        setSections(res.sectionBlueprints);
        setNegMarking(res.exam.negativeMarkingPenalty > 0);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Unable to load exam.');
      });

    return () => controller.abort();
  }, [navigate, resumeAttemptId, slug, state.status]);

  async function launchAttempt() {
    if (!slug || starting) return;
    setStarting(true);
    setError(null);
    try {
      const res = await apiRequest<StartedSession>('/api/attempts/start', {
        method: 'POST',
        body: {
          examSlug: slug,
          mode,
          sectionId: mode !== 'weak_drill' && selectedSectionId ? selectedSectionId : null,
          autoAdvanceSeconds: autoAdvanceSec,
          negativeMarkingEnabled: negMarking,
        },
      });
      setSession(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start exam attempt.');
    } finally {
      setStarting(false);
    }
  }

  if (session) {
    return (
      <ExamEngine
        key={session.attempt.id}
        pack={session.pack}
        attemptId={session.attempt.id}
        mode={session.attempt.mode}
        autoAdvanceSeconds={session.attempt.autoAdvanceSeconds}
        negativeMarkingEnabled={session.attempt.negativeMarkingEnabled}
        initialCheckpoint={session.checkpoint ?? null}
        onCompleted={(analytics) => {
          navigate(`/attempts/${analytics.attemptId}/report`, { replace: true });
        }}
        onExit={() => navigate('/dashboard')}
      />
    );
  }

  if (!user || (!exam && !error)) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F7F6F2] p-6">
        <div className="w-10 h-10 rounded-full border-4 border-[#0C192C]/15 border-t-[#0C192C] animate-spin" />
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F7F6F2] p-6">
        <div className="civic-card rounded-lg p-8 max-w-md text-center space-y-4">
          <p className="font-semibold text-[#B4232C]">{error || 'Unable to load exam.'}</p>
          <Link to="/dashboard" className="inline-block text-sm font-semibold underline text-[#0C192C]">
            Back to Portal
          </Link>
        </div>
      </div>
    );
  }

  if (!exam.hasAccess) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F7F6F2] p-6">
        <div className="max-w-md w-full civic-card rounded-lg p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-md bg-red-50 text-[#B4232C] mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-medium text-[#0C192C]">Unlock {exam.shortTitle}</h1>
          <p className="text-sm text-slate-600">
            This simulator is currently locked on your account. Complete checkout to unlock unlimited attempts, memory
            modules, and FSRS diagnostics immediately.
          </p>
          <Link
            to={`/pricing?exam=${exam.slug}`}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white font-medium text-sm"
          >
            Unlock Package Now
          </Link>
        </div>
      </div>
    );
  }

  const media = getExamMedia(exam.slug);

  return (
    <div className="min-h-dvh bg-[#F7F6F2] py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0C192C]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Portal
        </Link>

        <SlideReveal immediate from="bottom" distance={20} duration={0.48}>
          <div className="civic-card rounded-lg overflow-hidden">
          {/* Atmospheric Faded Exam Header */}
          <div className="relative overflow-hidden bg-[#0C192C] text-white px-6 sm:px-8 py-7">
            <img
              src={media.image}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-45 photo-fade-right pointer-events-none select-none"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(96deg, #0C192C 0%, rgba(12,25,44,0.92) 48%, rgba(12,25,44,0.52) 100%)',
              }}
            />
            <TopographicContourBg tone="dark" className="absolute inset-0 w-full h-full opacity-55" />
            <div className="relative">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-red-300">
                {exam.agency}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-white mt-1">{exam.title}</h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
                Configure your training mode, target competency section, and pacing controls before launching.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6 bg-white">
            {/* 1. Training Mode */}
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-600">
                1. Choose Training Mode
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'exam' as const,
                    title: 'Real Exam Simulator',
                    desc: 'Strict section countdowns, locked memory windows, scorecard after submit.',
                  },
                  {
                    id: 'practice' as const,
                    title: 'Guided Practice',
                    desc: 'Untimed learning with instant Check Answer & inline distractor breakdowns.',
                  },
                  {
                    id: 'weak_drill' as const,
                    title: 'FSRS Weak-Spot Drill',
                    desc: 'Pulls your due / missed / slow questions for spaced-repetition mastery.',
                  },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`p-4 rounded-md border text-left transition-colors duration-100 cursor-pointer ${
                      mode === m.id
                        ? 'border-[#0C192C] bg-[#0C192C] text-white'
                        : 'border-[#0C192C]/14 bg-[#F7F6F2] hover:border-[#0C192C]/35 text-[#0C192C]'
                    }`}
                  >
                    <span className="text-sm font-semibold block">{m.title}</span>
                    <span className={`text-xs mt-1 block leading-snug ${mode === m.id ? 'text-slate-300' : 'text-slate-600'}`}>
                      {m.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Single-Competency Targeted Section Scope */}
            {mode !== 'weak_drill' && sections.length > 1 && (
              <div className="space-y-2">
                <label
                  htmlFor="section-scope"
                  className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-600"
                >
                  <Layers className="w-3.5 h-3.5 text-[#0C192C]" />
                  2. Exam Scope (Full Simulation or Single Competency Drill)
                </label>
                <select
                  id="section-scope"
                  value={selectedSectionId}
                  onChange={(e) => setSelectedSectionId(e.target.value)}
                  className="w-full rounded-md border border-[#0C192C]/20 bg-[#F7F6F2] px-3.5 py-2.5 text-sm font-medium text-[#0C192C]"
                >
                  <option value="">
                    Full Multi-Section Exam ({sections.reduce((a, s) => a + s.questionCount, 0)} calibrated questions)
                  </option>
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      Targeted Drill: {s.title} ({s.questionCount} Qs)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 3. Per-Question Auto-Advance Timer */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-600">
                <Clock className="w-3.5 h-3.5 text-[#B4232C]" />
                3. Per-Question Auto-Advance Timer (Optional Speed Trainer)
              </div>
              <p className="text-xs text-slate-500">
                When enabled, each question displays its own countdown bar and automatically advances when time expires.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Off (Section Clock)', val: null },
                  { label: '20s / Question', val: 20 },
                  { label: '30s / Question', val: 30 },
                  { label: '45s / Question', val: 45 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setAutoAdvanceSec(opt.val)}
                    className={`py-2.5 px-3 rounded-md border text-xs font-semibold cursor-pointer transition-colors ${
                      autoAdvanceSec === opt.val
                        ? 'bg-[#B4232C] text-white border-[#B4232C]'
                        : 'bg-white text-[#0C192C] border-[#0C192C]/18 hover:bg-[#F7F6F2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* OACP Negative Marking Toggle */}
            {exam.negativeMarkingPenalty > 0 && (
              <label className="flex items-start gap-3 p-4 rounded-md bg-amber-50/90 border border-amber-300/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={negMarking}
                  onChange={(e) => setNegMarking(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded"
                />
                <div className="text-xs text-amber-950">
                  <span className="font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    Enable Official SSPO Negative Marking (−{exam.negativeMarkingPenalty} pts per wrong guess)
                  </span>
                  <span className="block mt-0.5 text-amber-900">
                    Tracks exact points lost to blind guessing vs leaving uncertain answers blank.
                  </span>
                </div>
              </label>
            )}

            <button
              type="button"
              disabled={starting}
              onClick={launchAttempt}
              className="tactile-btn w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] disabled:opacity-60 text-white font-semibold text-sm sm:text-base cursor-pointer"
            >
              {mode === 'weak_drill' ? <Brain className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {starting ? 'Preparing Simulator...' : 'Start Exam Now'}
            </button>
          </div>
        </div>
        </SlideReveal>
      </div>
    </div>
  );
}
