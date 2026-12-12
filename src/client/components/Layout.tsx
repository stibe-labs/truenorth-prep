import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Cookie, LayoutDashboard, LogOut, ShieldCheck, X } from 'lucide-react';
import { BRAND } from '../../shared/brand';
import { useAuth } from '../context/AuthContext';
import { EASE_EDITORIAL, EASE_EXIT, ScrollProgressBar } from './motion/MotionPrimitives';
import { TopographicContourBg, TrueNorthCrestSvg } from './svg/BrandVectors';

const COOKIE_PREF_KEY = 'tnp_cookie_consent_v1';

const QUICK_EXAMS = [
  { slug: 'oacp-sspo', label: 'OACP SSPO' },
  { slug: 'cbsa-otee', label: 'CBSA OTEE' },
  { slug: 'rcmp-oea', label: 'RCMP OEA' },
  { slug: 'alberta-apcat', label: 'Alberta APCAT' },
  { slug: 'bc-ethos', label: 'BC ETHOS' },
];

export function Layout({ children, hideChrome = false }: { children: React.ReactNode; hideChrome?: boolean }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Dark full-bleed hero routes use transparent floating header at scrollY=0, transitioning to frosted stone on scroll
  const hasDarkHero = location.pathname === '/' || location.pathname.startsWith('/exams/');
  const isTransparentHeader = hasDarkHero && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.key, location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  // Lock body scroll & support Escape close when mobile architectural menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_PREF_KEY);
      if (!saved) setShowCookieBanner(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  function saveCookieChoice(analyticsAccepted: boolean) {
    try {
      localStorage.setItem(
        COOKIE_PREF_KEY,
        JSON.stringify({ essential: true, analytics: analyticsAccepted, savedAt: new Date().toISOString() })
      );
    } catch {
      // ignore
    }
    setShowCookieBanner(false);
  }

  if (hideChrome) {
    return (
      <div className="min-h-dvh bg-[#F7F6F2] text-[#0C192C]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0C192C] focus:text-white focus:rounded-md"
        >
          Skip to main content
        </a>
        <main id="main-content">{children}</main>
      </div>
    );
  }

  const mobileLinks = [
    { num: '01', to: '/#exams', label: 'Canadian Exams' },
    { num: '02', to: '/demo', label: 'Free Live Demo' },
    { num: '03', to: '/pricing', label: 'Pricing' },
    ...(user ? [{ num: '04', to: '/dashboard', label: 'My Training Portal' }] : []),
    ...(user?.role === 'admin' ? [{ num: '05', to: '/admin', label: 'Admin Question CMS' }] : []),
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F6F2] text-[#0C192C]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0C192C] focus:text-white focus:rounded-md"
      >
        Skip to main content
      </a>

      {/* Adaptive Editorial Header — transparent over dark hero, frosted stone on scroll */}
      <header
        className={`${
          hasDarkHero ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
        } z-40 transition-colors duration-250 ${
          isTransparentHeader
            ? 'bg-transparent text-white border-b border-white/10'
            : 'bg-[#F7F6F2]/94 backdrop-blur-md text-[#0C192C] border-b border-[#0C192C]/10'
        }`}
      >
        {!isTransparentHeader && <ScrollProgressBar />}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <TrueNorthCrestSvg
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
              variant={isTransparentHeader ? 'light' : 'dark'}
            />
            <div className="leading-tight">
              <span
                className={`font-display font-medium tracking-[-0.015em] text-[17px] sm:text-[18px] block ${
                  isTransparentHeader ? 'text-white' : 'text-[#0C192C]'
                }`}
              >
                {BRAND.name}
              </span>
              <span
                className={`text-[10px] font-medium tracking-[0.06em] block ${
                  isTransparentHeader ? 'text-slate-300/90' : 'text-slate-500'
                }`}
              >
                Canadian Assessment Prep
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-[14px] font-medium">
            <Link
              to="/#exams"
              className={`transition-colors duration-150 ${
                isTransparentHeader ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-[#0C192C]'
              }`}
            >
              Canadian Exams
            </Link>
            <Link
              to="/demo"
              className={`transition-colors duration-150 ${
                isTransparentHeader ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-[#0C192C]'
              }`}
            >
              Free Live Demo
            </Link>
            <Link
              to="/pricing"
              className={`transition-colors duration-150 ${
                isTransparentHeader ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-[#0C192C]'
              }`}
            >
              Pricing
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className={`font-semibold transition-colors duration-150 inline-flex items-center gap-1.5 ${
                  isTransparentHeader ? 'text-emerald-300 hover:text-emerald-200' : 'text-[#0C192C] hover:text-[#B4232C]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                My Portal
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`transition-colors duration-150 inline-flex items-center gap-1.5 font-semibold ${
                  isTransparentHeader ? 'text-amber-300 hover:text-amber-200' : 'text-amber-800 hover:text-amber-950'
                }`}
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Admin CMS
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span
                  className={`text-xs font-medium hidden lg:inline truncate max-w-[160px] ${
                    isTransparentHeader ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {user.fullName}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                  className={`tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border text-xs font-semibold cursor-pointer ${
                    isTransparentHeader
                      ? 'border-white/20 bg-white/8 text-white hover:bg-white/15'
                      : 'border-[#0C192C]/15 bg-white text-slate-700 hover:border-[#0C192C]/35 hover:text-[#0C192C]'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                    isTransparentHeader ? 'text-slate-200 hover:text-white' : 'text-slate-700 hover:text-[#0C192C]'
                  }`}
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className={`tactile-btn px-4 py-2 rounded-md text-sm font-medium ${
                    isTransparentHeader
                      ? 'bg-white text-[#0C192C] hover:bg-slate-100'
                      : 'bg-[#0C192C] hover:bg-[#162640] text-white'
                  }`}
                >
                  Start Preparing
                </Link>
              </>
            )}
          </div>

          {/* Minimal Custom 2-Line Morphing Mobile Trigger */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className={`md:hidden w-11 h-11 inline-flex flex-col items-center justify-center gap-[5px] rounded-full border transition-colors duration-150 cursor-pointer ${
              isTransparentHeader
                ? 'border-white/20 bg-white/8 text-white hover:bg-white/15'
                : 'border-[#0C192C]/14 bg-white text-[#0C192C] hover:bg-[#0C192C]/5'
            }`}
          >
            <span className="w-[18px] h-[1.5px] bg-current rounded-full block" />
            <span className="w-[12px] h-[1.5px] bg-current rounded-full block self-end mr-[12px]" />
          </button>
        </div>
      </header>

      {/* Full-Screen Luxury Editorial Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-editorial-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: '0%' }}
            exit={{
              opacity: 0.92,
              x: '100%',
              transition: { duration: 0.28, ease: [0.55, 0, 1, 0.45] },
            }}
            transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
            className="md:hidden fixed inset-0 z-50 bg-[#0C192C] text-white flex flex-col justify-between overflow-y-auto"
          >
            <TopographicContourBg tone="dark" className="fixed inset-0 w-full h-full opacity-55" />

            {/* Top Bar inside Mobile Overlay */}
            <div className="relative px-5 h-16 flex items-center justify-between border-b border-white/10 shrink-0">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5">
                <TrueNorthCrestSvg className="w-8 h-8" variant="light" />
                <span className="font-display font-medium text-[17px] text-white">{BRAND.name}</span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="w-11 h-11 rounded-full border border-white/18 bg-white/8 hover:bg-white/16 inline-flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Center Editorial Numbered Navigation */}
            <div className="relative flex-1 px-6 py-7 flex flex-col justify-between gap-8">
              <nav aria-label="Mobile primary navigation" className="space-y-1">
                {mobileLinks.map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.34, delay: 0.08 + idx * 0.045, ease: EASE_EDITORIAL }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="group py-4 border-b border-white/10 flex items-center justify-between gap-4 active:opacity-75"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-[11px] text-red-400/90 font-semibold">{item.num}</span>
                        <span className="font-display text-[26px] font-medium tracking-[-0.02em] text-white">
                          {item.label}
                        </span>
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              {/* Direct Canadian Exam Shortcuts */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.24, ease: EASE_EDITORIAL }}
                className="space-y-3"
              >
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-400">
                  Direct Exam Editions
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_EXAMS.map((ex) => (
                    <Link
                      key={ex.slug}
                      to={`/exams/${ex.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2 rounded-md border border-white/14 bg-white/6 text-xs font-medium text-slate-100 active:bg-white/15"
                    >
                      {ex.label}
                    </Link>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Bottom Safe-Area Action Dock */}
            <div className="relative px-6 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-[#081222]/90 shrink-0">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-white truncate">{user.fullName}</span>
                    <span className="text-slate-400 truncate">{user.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await logout();
                      navigate('/');
                    }}
                    className="w-full py-3 rounded-md border border-red-400/35 bg-red-950/50 text-red-200 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3.5 text-center rounded-md border border-white/20 bg-white/6 text-white text-sm font-medium"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3.5 text-center rounded-md bg-[#B4232C] text-white text-sm font-medium"
                  >
                    Start Preparing
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Authoritative Canadian compliance footer with subtle topographic linework */}
      <footer
        className="relative overflow-hidden bg-[#0C192C] text-slate-300 border-t border-slate-800/80 mt-20"
        style={{ overflowAnchor: 'none' }}
      >
        <TopographicContourBg tone="dark" className="absolute inset-0 w-full h-full opacity-70" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 relative">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <TrueNorthCrestSvg className="w-9 h-9 shrink-0" variant="light" />
                <div>
                  <span className="font-display font-medium text-white text-lg block leading-tight">
                    {BRAND.name}
                  </span>
                  <span className="text-[11px] text-slate-400">Independent Canadian Public-Safety Prep</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-md">{BRAND.disclaimer}</p>
              <p className="text-xs text-slate-400">
                {BRAND.legalEntity} · {BRAND.address} ·{' '}
                <a href={`mailto:${BRAND.supportEmail}`} className="underline underline-offset-2 text-slate-200 hover:text-white">
                  {BRAND.supportEmail}
                </a>
              </p>
            </div>

            <div className="md:col-span-4">
              <h2 className="text-xs font-semibold text-slate-400 mb-3.5">Canadian Exam Simulators</h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li><Link to="/exams/oacp-sspo" className="hover:text-white transition-colors">Ontario OACP SSPO &amp; SK SIGMA</Link></li>
                <li><Link to="/exams/cbsa-otee" className="hover:text-white transition-colors">CBSA Border Services OTEE</Link></li>
                <li><Link to="/exams/rcmp-oea" className="hover:text-white transition-colors">RCMP Online Entrance (OEA)</Link></li>
                <li><Link to="/exams/alberta-apcat" className="hover:text-white transition-colors">Alberta APCAT (CPS / EPS)</Link></li>
                <li><Link to="/exams/bc-ethos" className="hover:text-white transition-colors">BC ETHOS (JIBC / VPD / SPS)</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h2 className="text-xs font-semibold text-slate-400 mb-3.5">Legal, Privacy &amp; Accessibility</h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy (PIPEDA &amp; Law 25)</Link></li>
                <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="/refund-policy" className="hover:text-white transition-colors">Refund &amp; Pass-Extension Policy</Link></li>
                <li><Link to="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link></li>
                <li><Link to="/accessibility" className="hover:text-white transition-colors">WCAG 2.1 AA Accessibility</Link></li>
                <li>
                  <button
                    type="button"
                    onClick={() => setShowCookieBanner(true)}
                    className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <Cookie className="w-3.5 h-3.5" aria-hidden="true" />
                    Cookie Settings
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} {BRAND.legalEntity}. All rights reserved. Prices in CAD.</p>
            <p className="font-mono text-[11px] text-slate-400">99.5% target availability · PIPEDA &amp; Law 25 aligned</p>
          </div>
        </div>
      </footer>

      {/* Cookie Consent Banner with smooth slide-up entrance & exit */}
      <AnimatePresence>
        {showCookieBanner && (
          <motion.div
            key="cookie-banner"
            role="dialog"
            aria-label="Cookie preferences"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.16, ease: EASE_EXIT } }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-[#0C192C] text-white border border-white/15 rounded-lg p-5 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <Cookie className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-2">
                <h2 className="text-sm font-semibold">Privacy &amp; Cookie Preferences</h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  We use essential session cookies to keep your exam progress secure. Optional analytics remain
                  disabled unless you choose to accept them.{' '}
                  <Link to="/cookies" className="underline text-white">
                    Learn more
                  </Link>
                  .
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => saveCookieChoice(false)}
                    className="tactile-btn flex-1 px-3 py-2 rounded-md border border-white/20 text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer"
                  >
                    Essential Only
                  </button>
                  <button
                    type="button"
                    onClick={() => saveCookieChoice(true)}
                    className="tactile-btn flex-1 px-3 py-2 rounded-md bg-[#B4232C] hover:bg-[#8F1B22] text-xs font-medium text-white cursor-pointer"
                  >
                    Accept All
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
