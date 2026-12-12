import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

/** Named Editorial Motion Tokens — unified across every route & interaction */
export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
export const EASE_EXIT = [0.55, 0, 1, 0.45] as const;
export const SPRING_TACTILE = { type: 'spring' as const, stiffness: 360, damping: 32 };
/** amount: 'some' guarantees tall sections or fast scrolls NEVER miss their reveal trigger */
export const VIEWPORT_ONCE = { once: true, amount: 'some' as const } as const;

/**
 * Razor-thin 2px scroll reading progress bar anchored at the bottom edge of the sticky header.
 * Pure GPU scaleX transform driven by spring-smoothed scroll progress.
 */
export function ScrollProgressBar() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B4232C] origin-left pointer-events-none"
      style={{ scaleX: smoothScaleX }}
    />
  );
}

/**
 * Scroll-linked editorial photograph parallax container.
 * Glides subtly at ~0.16x scroll rate inside an overflow-hidden frame without layout shift.
 */
export function ParallaxBackdrop({
  children,
  className = '',
  intensity = 38,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-intensity * 0.45, intensity]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.03, 1.09]);

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}>
      {reduced ? (
        <div className="w-full h-full">{children}</div>
      ) : (
        <motion.div className="w-full h-full will-change-transform" style={{ y, scale }}>
          {children}
        </motion.div>
      )}
    </div>
  );
}

/**
 * Editorial Curtain Mask Reveal — observes the STATIC outer wrapper so the inner
 * translated text NEVER misses its IntersectionObserver trigger on fast scroll.
 */
export function MaskReveal({
  children,
  delay = 0,
  duration = 0.65,
  immediate = false,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, VIEWPORT_ONCE);
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const revealed = immediate || inView;

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '100%', opacity: 0.01 }}
        animate={revealed ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.01 }}
        transition={{ duration, delay, ease: EASE_EDITORIAL }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Directional Slide + Reveal — observes static container ref so fast scrolling or
 * horizontal offset never misses IntersectionObserver.
 */
export function SlideReveal({
  children,
  from = 'bottom',
  distance = 24,
  delay = 0,
  duration = 0.58,
  immediate = false,
  className = '',
}: {
  children: React.ReactNode;
  from?: 'bottom' | 'left' | 'right' | 'top';
  distance?: number;
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, VIEWPORT_ONCE);
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset =
    from === 'left'
      ? { x: -distance, y: 0 }
      : from === 'right'
      ? { x: distance, y: 0 }
      : from === 'top'
      ? { x: 0, y: -distance }
      : { x: 0, y: distance };

  const revealed = immediate || inView;

  return (
    <motion.div
      ref={containerRef}
      className={className}
      initial={{ opacity: 0, ...initialOffset }}
      animate={revealed ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...initialOffset }}
      transition={{ duration, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered Container + Child Item — creates one unified editorial wave across card grids and lists.
 */
export function StaggerGroup({
  children,
  stagger = 0.075,
  delayChildren = 0.04,
  immediate = false,
  className = '',
}: {
  children: React.ReactNode;
  stagger?: number;
  delayChildren?: number;
  immediate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, VIEWPORT_ONCE);
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const revealed = immediate || inView;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={revealed ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  from = 'bottom',
  distance = 22,
  className = '',
}: {
  children: React.ReactNode;
  from?: 'bottom' | 'left' | 'right';
  distance?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const hiddenPos =
    from === 'left' ? { x: -distance, y: 0 } : from === 'right' ? { x: distance, y: 0 } : { x: 0, y: distance };

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, ...hiddenPos },
        visible: {
          opacity: 1,
          x: 0,
          y: 0,
          transition: { duration: 0.54, ease: EASE_EDITORIAL },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Crisp Page Entrance Transition on Route Change — responsive 280ms glide.
 */
export function PageTransition({
  routeKey,
  children,
}: {
  routeKey: string;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth Tabular-Nums Counter — animates from 0 to target value when scrolled into view.
 */
export function CountUpValue({
  value,
  suffix = '',
  decimals = 0,
  durationMs = 750,
  className = '',
}: {
  value: number;
  suffix?: string;
  decimals?: number;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, VIEWPORT_ONCE);
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [durationMs, inView, reduced, value]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * GPU-composited progress / chart bar animation (scaleX or scaleY only — never width/height).
 */
export function AnimatedBar({
  pct,
  axis = 'x',
  delay = 0,
  className = '',
}: {
  pct: number;
  axis?: 'x' | 'y';
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, VIEWPORT_ONCE);
  const clamped = Math.max(0.06, Math.min(1, pct / 100));
  const reduced = useReducedMotion();

  if (axis === 'y') {
    return (
      <div ref={ref} className="w-full h-full">
        <motion.div
          className={`w-full h-full origin-bottom ${className}`}
          initial={reduced ? { scaleY: clamped } : { scaleY: 0 }}
          animate={reduced || inView ? { scaleY: clamped } : { scaleY: 0 }}
          transition={{ duration: 0.65, delay, ease: EASE_EDITORIAL }}
        />
      </div>
    );
  }

  return (
    <div ref={ref} className="h-full w-full">
      <motion.div
        className={`h-full w-full origin-left ${className}`}
        initial={reduced ? { scaleX: clamped } : { scaleX: 0 }}
        animate={reduced || inView ? { scaleX: clamped } : { scaleX: 0 }}
        transition={{ duration: 0.65, delay, ease: EASE_EDITORIAL }}
      />
    </div>
  );
}
