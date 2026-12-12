import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { BRAND, formatCAD } from '../../shared/brand';
import type { ExamSummaryDTO } from '../../shared/types';
import { MaskReveal, ParallaxBackdrop, SlideReveal } from '../components/motion/MotionPrimitives';
import { TopographicContourBg } from '../components/svg/BrandVectors';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

interface TaxQuoteResp {
  itemTitle: string;
  accessDays: number;
  province: string;
  label: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  isStripeLive: boolean;
}

const PROVINCES = [
  { code: 'ON', name: 'Ontario (13% HST)' },
  { code: 'BC', name: 'British Columbia (5% GST)' },
  { code: 'AB', name: 'Alberta (5% GST)' },
  { code: 'QC', name: 'Quebec (5% GST + 9.975% QST)' },
  { code: 'SK', name: 'Saskatchewan (5% GST)' },
  { code: 'MB', name: 'Manitoba (5% GST)' },
  { code: 'NS', name: 'Nova Scotia (15% HST)' },
  { code: 'NB', name: 'New Brunswick (15% HST)' },
  { code: 'NL', name: 'Newfoundland & Labrador (15% HST)' },
  { code: 'PE', name: 'Prince Edward Island (15% HST)' },
];

export function PricingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialExam = searchParams.get('exam') || 'oacp-sspo';
  const [exams, setExams] = useState<ExamSummaryDTO[]>([]);
  const [packageType, setPackageType] = useState<'single' | 'bundle_all'>(
    searchParams.get('exam') ? 'single' : 'bundle_all'
  );
  const [selectedSlug, setSelectedSlug] = useState(initialExam);
  const [province, setProvince] = useState('ON');
  const [quote, setQuote] = useState<TaxQuoteResp | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<{ exams: ExamSummaryDTO[] }>('/api/exams', { signal: controller.signal })
      .then((res) => setExams(res.exams))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const q = new URLSearchParams({ packageType, province, examSlug: selectedSlug });
    apiRequest<TaxQuoteResp>(`/api/billing/quote?${q.toString()}`, { signal: controller.signal })
      .then(setQuote)
      .catch(() => {});
    return () => controller.abort();
  }, [packageType, selectedSlug, province]);

  async function handleCheckout() {
    if (!user) {
      navigate(`/register?next=${encodeURIComponent(`/pricing?exam=${selectedSlug}`)}`);
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiRequest<{
        mode: 'stripe' | 'dev_instant' | 'already_paid';
        checkoutUrl?: string;
        redirectUrl?: string;
      }>('/api/billing/checkout', {
        method: 'POST',
        body: {
          packageType,
          examSlug: packageType === 'single' ? selectedSlug : undefined,
          province,
          idempotencyKey: `chk-${user.id}-${packageType}-${selectedSlug}-${Date.now()}`,
        },
      });

      if (res.mode === 'stripe' && res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }
      navigate(res.redirectUrl || '/dashboard?unlocked=1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {/* Softly Faded Editorial Header Strip with Happy Graduate Photography */}
      <section className="relative overflow-hidden border-b border-[#0C192C]/10 bg-[#F7F6F2]">
        <ParallaxBackdrop intensity={24}>
          <img
            src="/images/student-relaxed-graduate.webp"
            alt=""
            width={1440}
            height={810}
            className="w-full h-full object-cover object-[right_22%] opacity-70 photo-fade-right"
          />
        </ParallaxBackdrop>
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{
            background:
              'linear-gradient(96deg, #F7F6F2 0%, rgba(247,246,242,0.96) 45%, rgba(247,246,242,0.54) 72%, rgba(247,246,242,0.16) 100%)',
          }}
        />
        <TopographicContourBg tone="light" className="absolute inset-0 w-full h-full opacity-75" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative">
          <div className="max-w-2xl space-y-3">
            <SlideReveal immediate from="left" distance={16} duration={0.45}>
              <div className="flex items-center gap-3 text-xs font-semibold text-[#B4232C]">
                <span className="w-5 h-px bg-[#B4232C]" aria-hidden="true" />
                <span>Transparent Canadian Pricing · Zero Subscriptions</span>
              </div>
            </SlideReveal>
            <MaskReveal immediate delay={0.08} duration={0.65}>
              <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.08] text-[#0C192C]">
                One-time access. Unlock instantly.
              </h1>
            </MaskReveal>
            <SlideReveal immediate from="bottom" distance={14} delay={0.18}>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                No hidden fees, no auto-renewals, and no artificial countdown timers. Every dollar and provincial GST,
                HST, or QST line item is calculated clearly before you pay.
              </p>
            </SlideReveal>
          </div>
        </div>
      </section>

      {/* Main Plan Chooser + Ledger Summary */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Package Options — Left Slide Entrance */}
          <SlideReveal immediate from="left" distance={22} delay={0.16} className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Single Exam Pass */}
            <button
              type="button"
              onClick={() => setPackageType('single')}
              className={`text-left rounded-lg p-6 border transition-colors duration-150 cursor-pointer ${
                packageType === 'single'
                  ? 'border-[#0C192C] bg-white ring-1 ring-[#0C192C]'
                  : 'border-[#0C192C]/12 bg-white hover:border-[#0C192C]/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#0C192C]/8">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                  Single Agency
                </span>
                <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-[#F7F6F2] text-[#0C192C]">
                  180 Days
                </span>
              </div>

              <h2 className="font-display text-2xl font-medium text-[#0C192C] mt-4">Single Exam Pass</h2>
              <p className="mt-2 font-mono text-3xl font-semibold text-[#0C192C] tabular-nums">
                {formatCAD(BRAND.singleDefaultPriceCents)}{' '}
                <span className="text-xs font-sans font-normal text-slate-500">CAD one-time</span>
              </p>
              <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                Ideal if you are targeting one specific entrance exam (e.g., Ontario OACP SSPO or CBSA OTEE).
              </p>

              <div className="mt-5" onClick={(e) => e.stopPropagation()}>
                <label htmlFor="single-exam-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select your exam
                </label>
                <select
                  id="single-exam-select"
                  value={selectedSlug}
                  onChange={(e) => {
                    setSelectedSlug(e.target.value);
                    setPackageType('single');
                  }}
                  className="w-full rounded-md border border-[#0C192C]/20 bg-[#F7F6F2] pl-3 pr-8 py-2.5 text-xs sm:text-sm font-medium text-[#0C192C] truncate"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.slug}>
                      {ex.shortTitle} — {ex.province} ({formatCAD(ex.priceCents)})
                    </option>
                  ))}
                </select>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {[
                  'Unlimited Timed Simulator & Practice Mode attempts',
                  'Locked Timed Memory & Observation trainer',
                  '6-Layer Diagnostic Scorecard & FSRS weak-spot drills',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </button>

            {/* All-Canada 5-Exam Pass */}
            <button
              type="button"
              onClick={() => setPackageType('bundle_all')}
              className={`text-left rounded-lg p-6 border transition-colors duration-150 cursor-pointer relative overflow-hidden ${
                packageType === 'bundle_all'
                  ? 'border-[#0C192C] bg-[#0C192C] text-white ring-1 ring-[#0C192C]'
                  : 'border-[#0C192C]/12 bg-white text-[#0C192C] hover:border-[#0C192C]/30'
              }`}
            >
              <div
                className={`flex items-center justify-between gap-2 pb-3 border-b ${
                  packageType === 'bundle_all' ? 'border-white/12' : 'border-[#0C192C]/8'
                }`}
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-red-400">
                  Best Value · Save $116 CAD
                </span>
                <span
                  className={`font-mono text-[11px] font-medium px-2 py-0.5 rounded ${
                    packageType === 'bundle_all' ? 'bg-white/12 text-slate-200' : 'bg-[#F7F6F2] text-[#0C192C]'
                  }`}
                >
                  365 Days
                </span>
              </div>

              <h2 className="font-display text-2xl font-medium mt-4">All-Canada 5-Exam Pass</h2>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
                {formatCAD(BRAND.bundlePriceCents)}{' '}
                <span
                  className={`text-xs font-sans font-normal ${
                    packageType === 'bundle_all' ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  CAD · 365 days
                </span>
              </p>
              <p
                className={`mt-3 text-xs leading-relaxed ${
                  packageType === 'bundle_all' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                Applying to multiple Canadian agencies? Unlock all five calibrated simulators for a full year.
              </p>

              <ul
                className={`mt-5 space-y-2.5 text-xs ${
                  packageType === 'bundle_all' ? 'text-slate-200' : 'text-slate-700'
                }`}
              >
                {[
                  'Ontario OACP SSPO (+ Saskatchewan SIGMA)',
                  'CBSA Border Services Officer OTEE',
                  'RCMP Online Entrance Assessment (OEA)',
                  'Alberta APCAT (Calgary & Edmonton)',
                  'BC ETHOS / JIBC (VPD & Surrey)',
                  'Full 365-day access + FSRS cross-exam analytics',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        packageType === 'bundle_all' ? 'text-emerald-400' : 'text-emerald-700'
                      }`}
                    />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </button>
          </SlideReveal>

          {/* Itemized CAD Provincial Tax Ledger Summary — Right Slide Entrance */}
          <SlideReveal immediate from="right" distance={22} delay={0.22} className="lg:col-span-4 civic-card rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#0C192C]/10">
              <div className="flex items-center gap-2 font-semibold text-sm text-[#0C192C]">
                <CreditCard className="w-4 h-4 text-[#B4232C]" />
                Order Summary
              </div>
              <span className="font-mono text-[11px] text-slate-500">CAD</span>
            </div>

            <div>
              <label htmlFor="province-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Canadian Province / Territory (GST / HST / QST)
              </label>
              <select
                id="province-select"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full rounded-md border border-[#0C192C]/20 bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#0C192C]"
              >
                {PROVINCES.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {quote && (
              <div className="bg-[#F7F6F2] border border-[#0C192C]/10 rounded-md p-4 space-y-2.5 text-sm">
                <p className="font-semibold text-[#0C192C] text-xs leading-snug">{quote.itemTitle}</p>
                <div className="flex justify-between text-slate-600 pt-2 border-t border-[#0C192C]/10">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium tabular-nums">{formatCAD(quote.subtotalCents)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{quote.label}</span>
                  <span className="font-mono font-medium tabular-nums">{formatCAD(quote.taxCents)}</span>
                </div>
                <div className="flex justify-between text-[#0C192C] font-semibold text-base pt-2.5 border-t border-[#0C192C]/18">
                  <span>Total Due Today</span>
                  <span className="font-mono tabular-nums">{formatCAD(quote.totalCents)} CAD</span>
                </div>
                <p className="text-[11px] text-slate-500 pt-1">
                  One-time payment only · Zero recurring charges · Automatic expiry after {quote.accessDays} days.
                </p>
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={submitting || !quote}
              onClick={handleCheckout}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] disabled:opacity-60 text-white font-medium text-sm transition-colors duration-150 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {submitting
                ? 'Processing...'
                : !user
                ? 'Sign Up & Proceed to Checkout'
                : quote?.isStripeLive
                ? `Pay ${formatCAD(quote.totalCents)} via Stripe`
                : `Complete Sandbox Checkout (${quote ? formatCAD(quote.totalCents) : ''})`}
            </button>

            {quote && !quote.isStripeLive && (
              <p className="text-[11px] text-amber-900 bg-amber-50/90 border border-amber-200 rounded-md p-3 leading-relaxed">
                <strong>Local Dev Mode:</strong> No live Stripe key configured yet. Clicking checkout runs the full
                order ledger and instant entitlement unlock locally.
              </p>
            )}

            <div className="flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                PCI SAQ A hosted payment architecture. Covered by our{' '}
                <Link to="/refund-policy" className="underline text-[#0C192C]">
                  7-Day Satisfaction &amp; Pass-Extension Policy
                </Link>
                .
              </span>
            </div>
          </SlideReveal>
        </div>
      </div>
    </div>
  );
}
