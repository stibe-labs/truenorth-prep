import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { TrueNorthCrestSvg } from '../svg/BrandVectors';
import { EASE_EDITORIAL } from './MotionPrimitives';

const SPLASH_SESSION_KEY = 'tnp_splash_seen_v1';

/**
 * Minimal Architectural Splash Screen — runs once per session (~1.25s total).
 * Features the TrueNorth polar compass emblem, a crimson meridian rule expansion,
 * Newsreader baseline curtain reveal, and a clean vertical curtain lift.
 */
export function SplashScreen() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return !sessionStorage.getItem(SPLASH_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (reduced) {
      setVisible(false);
      return;
    }
    if (!visible) return;

    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1180);

    return () => window.clearTimeout(timer);
  }, [reduced, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="truenorth-splash"
          aria-hidden="true"
          initial={{ y: '0%' }}
          exit={{
            y: '-100%',
            transition: { duration: 0.62, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] bg-[#0C192C] text-white flex flex-col items-center justify-center px-6 overflow-hidden pointer-events-none select-none"
        >
          {/* Subtle hairline meridian guide */}
          <div className="absolute inset-0 opacity-20">
            <svg viewBox="0 0 1440 900" fill="none" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
              <path
                d="M-80 650C240 540 520 420 820 470C1120 520 1320 410 1520 350"
                stroke="#CBD5E1"
                strokeOpacity="0.25"
                strokeWidth="1"
              />
              <path
                d="M-80 570C260 460 560 340 860 390C1160 440 1340 330 1520 270"
                stroke="#CBD5E1"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
            </svg>
          </div>

          <div className="relative flex flex-col items-center gap-5">
            {/* Emblem */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.48, ease: EASE_EDITORIAL }}
            >
              <TrueNorthCrestSvg className="w-14 h-14" variant="light" />
            </motion.div>

            {/* Wordmark curtain reveal */}
            <div className="overflow-hidden text-center">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.52, delay: 0.14, ease: EASE_EDITORIAL }}
                className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-white"
              >
                TrueNorth Prep
              </motion.p>
            </div>

            {/* Expanding crimson meridian bar */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.72, delay: 0.24, ease: EASE_EDITORIAL }}
              className="w-28 h-[1.5px] bg-[#B4232C] origin-center"
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.36 }}
              className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-slate-400"
            >
              Canadian Assessment Simulator
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
