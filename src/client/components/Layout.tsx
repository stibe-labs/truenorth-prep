import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Cookie, LayoutDashboard, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { BRAND } from '../../shared/brand';
import { useAuth } from '../context/AuthContext';
import { EASE_EDITORIAL, EASE_EXIT, ScrollProgressBar } from './motion/MotionPrimitives';
import { TopographicContourBg, TrueNorthCrestSvg } from './svg/BrandVectors';

const COOKIE_PREF_KEY = 'tnp_cookie_consent_v1';

export function Layout({ children, hideChrome = false }: { children: React.ReactNode; hideChrome?: boolean }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCookieBanner, setShowCookieBanner] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.key, location.pathname, location.hash]);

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

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F6F2] text-[#0C192C]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0C192C] focus:text-white focus:rounded-md"
      >
        Skip to main content
      </a>

      {/* Editorial Civic Header — light stone chrome with hairline scroll progress */}
      <header className="sticky top-0 z-40 bg-[#F7F6F2]/92 backdrop-blur-md border-b border-[#0C192C]/10 text-[#0C192C]">
        <ScrollProgressBar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <TrueNorthCrestSvg className="w-9 h-9 shrink-0" variant="dark" />
            <div className="leading-tight">
              <span className="font-display font-medium tracking-[-0.015em] text-[18px] text-[#0C192C] block">
                {BRAND.name}
              </span>
              <span className="text-[10.5px] font-medium text-slate-500 tracking-[0.06em] block">
                Canadian Assessment Prep
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-[14px] font-medium">
            <Link to="/#exams" className="text-slate-700 hover:text-[#0C192C] transition-colors duration-150">
              Canadian Exams
            </Link>
            <Link to="/demo" className="text-slate-700 hover:text-[#0C192C] transition-colors duration-150">
              Free Live Demo
            </Link>
            <Link to="/pricing" className="text-slate-700 hover:text-[#0C192C] transition-colors duration-150">
              Pricing
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className="text-[#0C192C] font-semibold hover:text-[#B4232C] transition-colors duration-150 inline-flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4 text-[#B4232C]" aria-hidden="true" />
                My Portal
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="text-amber-800 hover:text-amber-950 transition-colors duration-150 inline-flex items-center gap-1.5 font-semibold"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Admin CMS
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="text-xs font-medium text-slate-600 hidden lg:inline truncate max-w-[160px]">
                  {user.fullName}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#0C192C]/15 bg-white text-xs font-semibold text-slate-700 hover:border-[#0C192C]/35 hover:text-[#0C192C] transition-colors duration-150 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-[#0C192C] transition-colors duration-150"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-sm font-medium transition-colors duration-150"
                >
                  Start Preparing
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden w-11 h-11 inline-flex items-center justify-center rounded-md text-[#0C192C] hover:bg-[#0C192C]/5 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile drawer with smooth height/slide animation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-drawer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
              className="md:hidden border-t border-[#0C192C]/10 bg-[#F7F6F2] px-4 py-4 space-y-1.5 text-sm shadow-lg"
            >
              <Link to="/#exams" className="block py-2.5 px-3 rounded-md text-slate-800 hover:bg-white">
                Canadian Exams
              </Link>
              <Link to="/demo" className="block py-2.5 px-3 rounded-md text-slate-800 hover:bg-white">
                Free Live Demo
              </Link>
              <Link to="/pricing" className="block py-2.5 px-3 rounded-md text-slate-800 hover:bg-white">
                Pricing
              </Link>
              {user ? (
                <>
                  <Link to="/dashboard" className="block py-2.5 px-3 rounded-md text-[#0C192C] bg-white border border-[#0C192C]/10 font-semibold">
                    My Training Portal
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="block py-2.5 px-3 rounded-md text-amber-900 bg-amber-50 font-semibold">
                      Admin Question CMS
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      navigate('/');
                    }}
                    className="w-full text-left py-2.5 px-3 rounded-md text-[#B4232C] hover:bg-white cursor-pointer"
                  >
                    Sign Out ({user.email})
                  </button>
                </>
              ) : (
                <div className="pt-2 flex gap-2">
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 rounded-md border border-[#0C192C]/15 bg-white text-[#0C192C] font-medium"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center py-2.5 rounded-md bg-[#0C192C] text-white font-medium"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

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
              <h2 className="text-xs font-semibold text-slate-400 mb-3.5">
                Canadian Exam Simulators
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li><Link to="/exams/oacp-sspo" className="hover:text-white transition-colors">Ontario OACP SSPO &amp; SK SIGMA</Link></li>
                <li><Link to="/exams/cbsa-otee" className="hover:text-white transition-colors">CBSA Border Services OTEE</Link></li>
                <li><Link to="/exams/rcmp-oea" className="hover:text-white transition-colors">RCMP Online Entrance (OEA)</Link></li>
                <li><Link to="/exams/alberta-apcat" className="hover:text-white transition-colors">Alberta APCAT (CPS / EPS)</Link></li>
                <li><Link to="/exams/bc-ethos" className="hover:text-white transition-colors">BC ETHOS (JIBC / VPD / SPS)</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h2 className="text-xs font-semibold text-slate-400 mb-3.5">
                Legal, Privacy &amp; Accessibility
              </h2>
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
            exit={{ opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.18, ease: EASE_EXIT } }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-[#0C192C] text-white border border-white/15 rounded-lg p-5 shadow-2xl"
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
