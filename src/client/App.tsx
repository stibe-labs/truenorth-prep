import { Suspense, lazy, useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { PageTransition } from './components/motion/MotionPrimitives';
import { AuthProvider } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';

// Route-level code splitting for fast initial bundle (<100KB gzipped)
const ExamDetailPage = lazy(() => import('./pages/ExamDetailPage').then((m) => ({ default: m.ExamDetailPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const DemoPage = lazy(() => import('./pages/DemoPage').then((m) => ({ default: m.DemoPage })));
const ExamRunnerPage = lazy(() => import('./pages/ExamRunnerPage').then((m) => ({ default: m.ExamRunnerPage })));
const ScoreReportPage = lazy(() => import('./pages/ScoreReportPage').then((m) => ({ default: m.ScoreReportPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const LegalPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.LegalPage })));

function resetWindowScrollTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

/**
 * Deterministic SPA Scroll Manager — guarantees every route click opens at y=0
 * (never landing on the footer on mobile) while preserving #hash anchor navigation.
 */
function ScrollManager() {
  const { key, pathname, search, hash } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useLayoutEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (attempts < 12) {
          attempts += 1;
          requestAnimationFrame(tryScroll);
        }
      };
      requestAnimationFrame(tryScroll);
      return;
    }

    resetWindowScrollTop();
    // Re-assert top scroll on the next paint frame after lazy chunks & motion wrappers settle (iOS/mobile safety)
    const rafId = requestAnimationFrame(resetWindowScrollTop);
    return () => cancelAnimationFrame(rafId);
  }, [key, pathname, search, hash]);

  return null;
}

function PageSkeleton() {
  return (
    <div className="min-h-[85dvh] max-w-5xl mx-auto px-4 py-12 space-y-5 animate-pulse" aria-busy="true">
      <div className="h-10 w-64 rounded-md bg-[#0C192C]/10" />
      <div className="h-56 rounded-lg bg-[#0C192C]/8" />
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#B4232C]">Error 404</p>
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0C192C]">Page Not Found</h1>
      <p className="text-sm text-slate-600">
        The route you visited does not exist. Explore our Canadian law enforcement exam simulators or try the live demo.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link to="/" className="px-5 py-2.5 rounded-md bg-[#0C192C] hover:bg-[#162640] text-white text-sm font-medium">
          Go Home
        </Link>
        <Link to="/demo" className="px-5 py-2.5 rounded-md border border-[#0C192C]/20 bg-white text-[#0C192C] text-sm font-medium">
          Free Live Demo
        </Link>
      </div>
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const hideChrome = location.pathname === '/demo' || location.pathname.startsWith('/exam-run/');

  return (
    <>
      <ScrollManager />
      <Layout hideChrome={hideChrome}>
        <Suspense fallback={<PageSkeleton />}>
          <PageTransition routeKey={location.pathname}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/exams/:slug" element={<ExamDetailPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/demo" element={<DemoPage />} />
              <Route path="/exam-run/:slug" element={<ExamRunnerPage />} />
              <Route path="/attempts/:id/report" element={<ScoreReportPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/privacy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />
              <Route path="/refund-policy" element={<LegalPage kind="refund" />} />
              <Route path="/cookies" element={<LegalPage kind="cookies" />} />
              <Route path="/accessibility" element={<LegalPage kind="accessibility" />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </PageTransition>
        </Suspense>
      </Layout>
    </>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
