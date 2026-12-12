import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import type { UserDTO } from '../../shared/types';
import { MaskReveal, SlideReveal } from '../components/motion/MotionPrimitives';
import { TopographicContourBg, TrueNorthCrestSvg } from '../components/svg/BrandVectors';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

function AuthEditorialFrame({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="civic-card rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Atmospheric Canadian Editorial Panel (Desktop) — calm slide-in */}
        <SlideReveal
          immediate
          from="left"
          distance={20}
          duration={0.58}
          className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#0C192C] text-white p-9 flex-col justify-between"
        >
          <img
            src="/images/student-confident-future.webp"
            alt="Confident Canadian applicant stepping forward after exam preparation"
            width={1440}
            height={810}
            className="absolute inset-0 w-full h-full object-cover object-[center_20%] opacity-68 pointer-events-none select-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,25,44,0.86) 0%, rgba(12,25,44,0.48) 48%, rgba(12,25,44,0.92) 100%)',
            }}
          />
          <TopographicContourBg tone="dark" className="absolute inset-0 w-full h-full opacity-60" />

          <div className="relative space-y-5">
            <TrueNorthCrestSvg className="w-10 h-10" variant="light" />
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-red-300">
                Canadian Public-Safety Portal
              </p>
              <MaskReveal immediate delay={0.14}>
                <h2 className="font-display text-2xl font-medium leading-snug text-white">
                  Timed exam simulation, locked visual recall, and six-layer diagnostics.
                </h2>
              </MaskReveal>
            </div>
          </div>

          <div className="relative pt-6 border-t border-white/12 space-y-2.5 text-xs text-slate-300">
            <p>All 5 official Canadian entrance exam formats supported:</p>
            <p className="font-mono text-[11px] text-slate-200 leading-relaxed">
              OACP SSPO · CBSA OTEE · RCMP OEA · Alberta APCAT · BC ETHOS
            </p>
          </div>
        </SlideReveal>

        {/* Right High-Craft Form Surface */}
        <SlideReveal immediate from="right" distance={18} delay={0.08} duration={0.55} className="lg:col-span-7 p-6 sm:p-10 bg-white">
          <div className="mb-6 space-y-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B4232C]">
              {eyebrow}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#0C192C]">{title}</h1>
            <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
        </SlideReveal>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = searchParams.get('next') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitCredentials(targetEmail: string, targetPassword: string) {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ user: UserDTO }>('/api/auth/login', {
        method: 'POST',
        body: { email: targetEmail, password: targetPassword },
      });
      setUser(res.user);
      navigate(res.user.role === 'admin' && nextUrl === '/dashboard' ? '/admin' : nextUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitCredentials(email, password);
  }

  return (
    <AuthEditorialFrame
      eyebrow="Applicant Portal"
      title="Sign in to your portal"
      subtitle="Resume checkpointed sessions, review scorecards, and launch weak-spot drills."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-[#0C192C]/20 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0C192C]"
            placeholder="you@example.ca"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-[#0C192C]/20 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0C192C]"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <div role="alert" className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-md bg-[#0C192C] hover:bg-[#162640] disabled:opacity-60 text-white font-medium text-sm transition-colors duration-150 cursor-pointer"
        >
          {submitting ? 'Signing In...' : 'Log In'}
        </button>
      </form>

      {/* Quick Demo Accounts for instant local testing */}
      <div className="mt-6 pt-5 border-t border-[#0C192C]/10 space-y-2.5">
        <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-500">
          Quick Demo Access (Seeded Accounts)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => submitCredentials('alex.student@truenorthprep.ca', 'StudentCanada2026!')}
            className="px-3.5 py-2.5 rounded-md border border-[#0C192C]/12 bg-[#F7F6F2] hover:bg-[#EFEDE6] text-left text-xs transition-colors cursor-pointer"
          >
            <span className="font-semibold text-[#0C192C] block">Demo Student</span>
            <span className="text-[11px] text-slate-500">OACP + CBSA unlocked</span>
          </button>
          <button
            type="button"
            onClick={() => submitCredentials('admin@truenorthprep.ca', 'AdminCanada2026!')}
            className="px-3.5 py-2.5 rounded-md border border-amber-300/60 bg-amber-50/70 hover:bg-amber-100/70 text-left text-xs transition-colors cursor-pointer"
          >
            <span className="font-semibold text-amber-950 block">Demo Admin</span>
            <span className="text-[11px] text-amber-800">All exams + Question CMS</span>
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-600">
        New applicant?{' '}
        <Link to="/register" className="font-semibold text-[#B4232C] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthEditorialFrame>
  );
}

export function RegisterPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = searchParams.get('next') || '/dashboard';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTosPrivacy, setAcceptTosPrivacy] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (!acceptTosPrivacy) {
      setError('Please confirm that you accept the Terms of Service and Privacy Policy.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ user: UserDTO }>('/api/auth/register', {
        method: 'POST',
        body: {
          fullName,
          email,
          password,
          locale: 'en',
          acceptTosPrivacy: true,
          marketingOptIn,
        },
      });
      setUser(res.user);
      navigate(nextUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthEditorialFrame
      eyebrow="New Applicant"
      title="Create applicant account"
      subtitle="Save exam attempts, track FSRS weak areas, and unlock Canadian simulators."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-md border border-[#0C192C]/20 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0C192C]"
            placeholder="Jordan Patel"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-[#0C192C]/20 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0C192C]"
            placeholder="jordan@example.ca"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Password (min 8 chars, letters + numbers)
          </label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-[#0C192C]/20 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0C192C]"
            placeholder="Create a strong password"
          />
        </div>

        {/* Unchecked mandatory Privacy/ToS checkbox (PIPEDA + Law 25) */}
        <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={acceptTosPrivacy}
            onChange={(e) => setAcceptTosPrivacy(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#B4232C]"
          />
          <span>
            I agree to the{' '}
            <Link to="/terms" className="underline font-semibold text-[#0C192C]">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="underline font-semibold text-[#0C192C]">
              Privacy Policy (PIPEDA &amp; Quebec Law 25)
            </Link>
            .
          </span>
        </label>

        {/* Separate unticked optional marketing consent */}
        <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#B4232C]"
          />
          <span>
            (Optional) Send me Canadian police and CBSA recruitment exam updates. You may unsubscribe at any time.
          </span>
        </label>

        {error && (
          <div role="alert" className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] disabled:opacity-60 text-white font-medium text-sm transition-colors duration-150 cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#0C192C] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthEditorialFrame>
  );
}
