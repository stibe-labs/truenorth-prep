import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Brain,
  CheckCircle2,
  Clock,
  Download,
  FileBarChart2,
  Lock,
  Play,
  Receipt,
  RotateCcw,
  Shield,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { formatCAD } from '../../shared/brand';
import type { DashboardResponseDTO, OrderReceiptDTO } from '../../shared/types';
import {
  AnimatedBar,
  CountUpValue,
  MaskReveal,
  ParallaxBackdrop,
  SlideReveal,
  StaggerGroup,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import { getExamMedia, TopographicContourBg } from '../components/svg/BrandVectors';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

function daysRemaining(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function DashboardPage() {
  const { state, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const justUnlocked = searchParams.get('unlocked') === '1' || searchParams.get('checkout') === 'success';

  const [data, setData] = useState<DashboardResponseDTO | null>(null);
  const [orders, setOrders] = useState<OrderReceiptDTO[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [deleteEmail, setDeleteEmail] = useState('');
  const [dsarMsg, setDsarMsg] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === 'guest') {
      navigate('/login?next=/dashboard');
      return;
    }
    if (state.status !== 'authenticated') return;

    const controller = new AbortController();
    setError(null);
    Promise.all([
      apiRequest<DashboardResponseDTO>('/api/auth/dashboard', { signal: controller.signal }),
      apiRequest<{ orders: OrderReceiptDTO[] }>('/api/billing/orders', { signal: controller.signal }).catch(() => ({
        orders: [],
      })),
    ])
      .then(([dashRes, ordRes]) => {
        if (controller.signal.aborted) return;
        setError(null);
        setData(dashRes);
        setOrders(ordRes.orders);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Could not load dashboard.');
      });
    return () => controller.abort();
  }, [navigate, state.status]);

  async function handleExportData() {
    try {
      const payload = await apiRequest<Record<string, unknown>>('/api/privacy/export');
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `truenorth-prep-data-export.json`;
      a.click();
      URL.revokeObjectURL(url);
      setDsarMsg('Your PIPEDA / Quebec Law 25 personal data export has been downloaded.');
    } catch (err) {
      setDsarMsg(err instanceof Error ? err.message : 'Export failed.');
    }
  }

  async function handleDeleteAccount() {
    if (!data) return;
    try {
      await apiRequest('/api/privacy/delete-request', {
        method: 'POST',
        body: { confirmEmail: deleteEmail },
      });
      await logout();
      navigate('/');
    } catch (err) {
      setDsarMsg(err instanceof Error ? err.message : 'Deletion verification failed.');
    }
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-[#B4232C] font-semibold">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-[#0C192C]/8 rounded-lg" />
          ))}
        </div>
        <div className="h-72 bg-[#0C192C]/6 rounded-lg" />
      </div>
    );
  }

  const unlockedExams = data.exams.filter((e) => e.hasAccess);
  const lockedExams = data.exams.filter((e) => !e.hasAccess);
  const inProgressAttempt = data.recentAttempts.find((a) => a.status === 'in_progress');
  const completedAttempts = data.recentAttempts.filter((a) => a.status === 'completed').slice(0, 8).reverse();

  return (
    <div>
      {/* Calm Architectural Portal Header with Radiant Student Success Photo */}
      <section className="relative overflow-hidden border-b border-[#0C192C]/10 bg-[#F7F6F2]">
        <ParallaxBackdrop intensity={22}>
          <img
            src="/images/student-pass-celebration.webp"
            alt=""
            width={1440}
            height={810}
            className="w-full h-full object-cover object-[right_24%] opacity-48 photo-fade-right"
          />
        </ParallaxBackdrop>
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{
            background:
              'linear-gradient(96deg, #F7F6F2 0%, rgba(247,246,242,0.96) 48%, rgba(247,246,242,0.58) 76%, rgba(247,246,242,0.22) 100%)',
          }}
        />
        <TopographicContourBg tone="light" className="absolute inset-0 w-full h-full opacity-60" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B4232C]">
                Applicant Training Portal
              </p>
              <MaskReveal immediate duration={0.6}>
                <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0C192C]">
                  Welcome back, {data.user.fullName}
                </h1>
              </MaskReveal>
            </div>
            <Link
              to="/pricing"
              className="tactile-btn inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-xs sm:text-sm font-medium"
            >
              Unlock More Canadian Exams
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {justUnlocked && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-300 p-4 flex items-center gap-3 text-emerald-950 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <strong>Payment Confirmed — Simulator Unlocked.</strong> Select your exam below and click{' '}
              <strong>Start Timed Exam</strong> to launch your training session immediately.
            </div>
          </div>
        )}

        {/* Resume In-Progress Exam Banner */}
        {inProgressAttempt && (
          <div className="rounded-lg bg-amber-50/90 border border-amber-300/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <RotateCcw className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-950">
                <p className="font-semibold">Unfinished Simulator Session Saved</p>
                <p className="text-xs text-amber-900 mt-0.5">
                  {inProgressAttempt.examTitle} ({inProgressAttempt.mode.replace('_', ' ')} mode) — your checkpoint is
                  ready to resume.
                </p>
              </div>
            </div>
            <Link
              to={`/exam-run/${inProgressAttempt.examSlug}?resume=${inProgressAttempt.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              Resume Exam
            </Link>
          </div>
        )}

        {/* 2x2 Mobile / 4-Col Desktop Readiness KPI Ledger with Staggered CountUp */}
        <StaggerGroup immediate stagger={0.07} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StaggerItem distance={16} className="civic-card rounded-lg p-4 sm:p-5">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-500">
              Unlocked Exams
            </span>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0C192C] mt-1.5 tabular-nums">
              {unlockedExams.length} / {data.exams.length}
            </p>
          </StaggerItem>
          <StaggerItem distance={16} className="civic-card rounded-lg p-4 sm:p-5">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-500">
              Avg Readiness
            </span>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-800 mt-1.5 tabular-nums">
              {data.overallReadinessPct !== null ? (
                <CountUpValue value={data.overallReadinessPct} decimals={1} suffix="%" />
              ) : (
                '—'
              )}
            </p>
          </StaggerItem>
          <StaggerItem distance={16} className="civic-card rounded-lg p-4 sm:p-5">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-500">
              Questions Trained
            </span>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0C192C] mt-1.5 tabular-nums">
              <CountUpValue value={data.totalQuestionsPracticed} />
            </p>
          </StaggerItem>
          <StaggerItem distance={16} className="civic-card rounded-lg p-4 sm:p-5">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-500">
              FSRS Weak Items Due
            </span>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#B4232C] mt-1.5 tabular-nums">
              <CountUpValue value={data.dueFsrsCount} />
            </p>
          </StaggerItem>
        </StaggerGroup>

        {/* Score Progression Chart with GPU scaleY Animated Bars */}
        {completedAttempts.length > 0 && (
          <SlideReveal from="bottom" distance={20}>
            <section className="civic-card rounded-lg p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#0C192C]/8">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[#0C192C]">
                  Readiness Score Progression (Last {completedAttempts.length}{' '}
                  {completedAttempts.length === 1 ? 'Attempt' : 'Attempts'})
                </h2>
                <span className="font-mono text-[11px] text-slate-500">Target Pass Zone: 70%+</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 items-end pt-1">
                {completedAttempts.map((att, idx) => (
                  <Link
                    key={att.id}
                    to={`/attempts/${att.id}/report`}
                    className="group flex flex-col items-center gap-1.5"
                    title={`${att.examTitle}: ${att.percentage}%`}
                  >
                    <span className="font-mono text-xs font-semibold text-[#0C192C] tabular-nums">
                      {att.percentage}%
                    </span>
                    <div className="w-full h-24 bg-[#F7F6F2] border border-[#0C192C]/8 rounded flex items-end overflow-hidden p-1">
                      <AnimatedBar
                        axis="y"
                        pct={Math.max(10, att.percentage)}
                        delay={idx * 0.08}
                        className={`rounded-xs transition-colors ${
                          att.passed
                            ? 'bg-emerald-700 group-hover:bg-emerald-800'
                            : 'bg-[#B4232C] group-hover:bg-[#8F1B22]'
                        }`}
                      />
                    </div>
                    <span className="font-mono text-[10px] font-medium text-slate-500 truncate max-w-full">
                      #{idx + 1} · {att.examSlug.split('-')[0].toUpperCase()}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </SlideReveal>
        )}

        {/* Unlocked Simulators — with subtle regional editorial photo top strip */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#0C192C]">Your Active Exam Simulators</h2>
          {unlockedExams.length === 0 ? (
            <div className="civic-card rounded-lg p-8 text-center space-y-3">
              <p className="text-[#0C192C] font-semibold">You haven’t unlocked an exam package yet.</p>
              <p className="text-sm text-slate-600">
                Try our free 5-question demo or unlock any Canadian exam starting at $49 CAD one-time.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link
                  to="/demo"
                  className="px-4 py-2 rounded-md border border-[#0C192C]/20 text-sm font-medium text-[#0C192C]"
                >
                  Try Free Demo
                </Link>
                <Link to="/pricing" className="px-5 py-2 rounded-md bg-[#B4232C] text-white text-sm font-medium">
                  Unlock an Exam
                </Link>
              </div>
            </div>
          ) : (
            <StaggerGroup stagger={0.09} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {unlockedExams.map((exam) => {
                const daysLeft = daysRemaining(exam.accessExpiresAt);
                const media = getExamMedia(exam.slug);
                return (
                  <StaggerItem key={exam.id} distance={22}>
                    <div className="civic-card editorial-card-hover rounded-lg overflow-hidden h-full flex flex-col justify-between group">
                      <div>
                        <div className="relative h-24 overflow-hidden bg-[#0C192C]">
                          <img
                            src={media.image}
                            alt=""
                            loading="lazy"
                            className="editorial-photo-zoom w-full h-full object-cover opacity-70"
                          />
                          <div
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.45) 35%, rgba(12,25,44,0.45) 100%)',
                            }}
                          />
                          <div className="absolute top-3 left-4 right-4 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-emerald-950 bg-emerald-50/95 border border-emerald-300/80 px-2.5 py-0.5 rounded">
                              {daysLeft !== null ? `Active · ${daysLeft} days left` : 'Active Access'}
                            </span>
                            <span className="text-[11px] font-mono bg-[#0C192C]/80 text-white px-2 py-0.5 rounded">
                              Pass cutoff: {exam.passThresholdPct}%
                            </span>
                          </div>
                        </div>

                        <div className="px-5 pt-2 pb-4">
                          <h3 className="font-display text-xl font-medium text-[#0C192C]">{exam.title}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {exam.agency} · {exam.seededQuestionCount} simulator questions ready
                          </p>
                        </div>
                      </div>

                      <div className="px-5 pb-5 flex flex-wrap gap-2">
                        <Link
                          to={`/exam-run/${exam.slug}?mode=exam`}
                          className="tactile-btn flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white text-xs font-semibold"
                        >
                          <Play className="w-3.5 h-3.5" /> Start Timed Exam
                        </Link>
                        <Link
                          to={`/exam-run/${exam.slug}?mode=practice`}
                          className="tactile-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-xs font-medium"
                        >
                          Practice Mode
                        </Link>
                        <Link
                          to={`/exam-run/${exam.slug}?mode=weak_drill`}
                          className="tactile-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#F7F6F2] hover:bg-[#EFEDE6] border border-[#0C192C]/12 text-[#0C192C] text-xs font-semibold"
                        >
                          <Brain className="w-3.5 h-3.5 text-[#B4232C]" /> Weak Drill
                        </Link>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          )}
        </section>

        {/* Locked Exams Available */}
        {lockedExams.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-medium text-[#0C192C]">Additional Canadian Simulators Available</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lockedExams.map((exam) => (
                <div key={exam.id} className="civic-card rounded-lg p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">{exam.province}</span>
                      <span className="font-mono font-semibold text-[#0C192C]">{formatCAD(exam.priceCents)}</span>
                    </div>
                    <h3 className="font-display text-lg font-medium text-[#0C192C] mt-1.5">{exam.shortTitle}</h3>
                    <p className="text-xs text-slate-500 mt-1">{exam.agency}</p>
                  </div>
                  <Link
                    to={`/pricing?exam=${exam.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-xs font-medium transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" /> Unlock {exam.shortTitle}
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Attempt History */}
        <section className="civic-card rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#0C192C]/8">
            <TrendingUp className="w-4 h-4 text-[#B4232C]" />
            <h2 className="font-display text-xl font-medium text-[#0C192C]">Recent Training Attempts &amp; Scorecards</h2>
          </div>

          {data.recentAttempts.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No completed attempts yet. Launch any unlocked simulator above to generate your first 6-layer diagnostic
              scorecard.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#0C192C]/10 text-slate-500 font-mono uppercase text-[10.5px]">
                    <th className="py-2.5 pr-4">Exam</th>
                    <th className="py-2.5 pr-4">Mode</th>
                    <th className="py-2.5 pr-4">Score</th>
                    <th className="py-2.5 pr-4">Pace</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentAttempts.map((att) => (
                    <tr key={att.id} className="border-b border-[#0C192C]/6 last:border-0">
                      <td className="py-3 pr-4 font-semibold text-[#0C192C]">{att.examTitle}</td>
                      <td className="py-3 pr-4 font-mono uppercase text-[11px] text-slate-600">
                        {att.mode.replace('_', ' ')}
                      </td>
                      <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-[#0C192C]">
                        {att.status === 'completed' ? `${att.percentage}% (${att.rawScore}/${att.maxScore})` : 'In progress'}
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-600 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {att.avgSecondsPerQ}s/Q
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {att.status === 'completed' ? (
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              att.passed ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-[#B4232C]'
                            }`}
                          >
                            {att.passed ? 'PASS' : 'NEEDS WORK'}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-900">
                            PAUSED
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {att.status === 'completed' ? (
                          <Link
                            to={`/attempts/${att.id}/report`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B4232C] hover:underline"
                          >
                            <FileBarChart2 className="w-3.5 h-3.5" />
                            View Report
                          </Link>
                        ) : (
                          <Link
                            to={`/exam-run/${att.examSlug}?resume=${att.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline"
                          >
                            <Play className="w-3.5 h-3.5" />
                            Resume
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Itemized CAD Order Receipts */}
        {orders.length > 0 && (
          <section className="civic-card rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#0C192C]/8">
              <Receipt className="w-4 h-4 text-[#0C192C]" />
              <h2 className="font-display text-xl font-medium text-[#0C192C]">Your Order Receipts (CAD)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#0C192C]/10 text-slate-500 font-mono uppercase text-[10.5px]">
                    <th className="py-2 pr-4">Receipt ID</th>
                    <th className="py-2 pr-4">Package</th>
                    <th className="py-2 pr-4">Subtotal</th>
                    <th className="py-2 pr-4">Tax</th>
                    <th className="py-2 pr-4">Total Paid</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id} className="border-b border-[#0C192C]/6 last:border-0">
                      <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">{ord.id}</td>
                      <td className="py-2.5 pr-4 font-medium text-[#0C192C]">
                        {ord.package_type === 'bundle_all'
                          ? 'All-Canada 5-Exam Pass (365d)'
                          : ord.exam_title || 'Single Exam'}
                      </td>
                      <td className="py-2.5 pr-4 font-mono tabular-nums">{formatCAD(ord.amount_cents)}</td>
                      <td className="py-2.5 pr-4 font-mono tabular-nums">{formatCAD(ord.tax_cents)}</td>
                      <td className="py-2.5 pr-4 font-mono font-semibold tabular-nums text-[#0C192C]">
                        {formatCAD(ord.amount_cents + ord.tax_cents)} CAD
                      </td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-semibold uppercase">
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* PIPEDA & Quebec Law 25 Privacy & DSAR Controls */}
        <section className="rounded-lg bg-[#EFEDE6]/80 border border-[#0C192C]/10 p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#0C192C] font-semibold text-sm">
            <Shield className="w-4 h-4 text-[#0C192C]" />
            Privacy &amp; Data Controls (PIPEDA &amp; Quebec Law 25)
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600 max-w-xl">
                Download a portable JSON copy of your profile, consent audit records, orders, and exam attempts at any
                time.
              </p>
              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-white border border-[#0C192C]/18 hover:bg-[#F7F6F2] text-xs font-semibold text-[#0C192C] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export My Personal Data (JSON)
              </button>
            </div>

            {data.user.role !== 'admin' && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="email"
                  value={deleteEmail}
                  onChange={(e) => setDeleteEmail(e.target.value)}
                  placeholder="Type your email to delete account"
                  className="rounded-md border border-[#0C192C]/18 bg-white px-3 py-2 text-xs text-[#0C192C]"
                />
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-white text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Account
                </button>
              </div>
            )}
          </div>
          {dsarMsg && <p className="text-xs font-medium text-[#0C192C]">{dsarMsg}</p>}
        </section>
      </div>
    </div>
  );
}
