import { motion, useReducedMotion } from 'motion/react';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../motion/MotionPrimitives';

/**
 * Maps each Canadian exam slug to its bespoke art-directed editorial photograph.
 * Images are converted to lightweight WebP in /public/images/ with aspect-ratio stability.
 */
export const EXAM_MEDIA_MAP: Record<
  string,
  { image: string; alt: string; regionCode: string; coordinates: string }
> = {
  'oacp-sspo': {
    image: '/images/exam-oacp-ontario.webp',
    alt: 'Downtown Ontario urban street grid avenues at quiet dusk',
    regionCode: 'ON / SK',
    coordinates: '43.6532° N · 79.3832° W',
  },
  'cbsa-otee': {
    image: '/images/exam-cbsa-border.webp',
    alt: 'Canadian maritime port terminal and suspension bridge in coastal morning mist',
    regionCode: 'FEDERAL · PORTS',
    coordinates: '49.2827° N · 123.1207° W',
  },
  'rcmp-oea': {
    image: '/images/exam-rcmp-prairie.webp',
    alt: 'Western Canadian highway stretching toward northern foothills under overcast skies',
    regionCode: 'FEDERAL · RCMP',
    coordinates: '50.4452° N · 104.6189° W',
  },
  'alberta-apcat': {
    image: '/images/exam-alberta-apcat.webp',
    alt: 'Alberta civic skyline and foothills silhouette at twilight',
    regionCode: 'ALBERTA',
    coordinates: '51.0447° N · 114.0719° W',
  },
  'bc-ethos': {
    image: '/images/exam-bc-ethos.webp',
    alt: 'Pacific Northwest coastal skyline and harbour bridge in evening mist',
    regionCode: 'BRITISH COLUMBIA',
    coordinates: '49.2057° N · 122.9110° W',
  },
};

export function getExamMedia(slug: string) {
  return (
    EXAM_MEDIA_MAP[slug] ?? {
      image: '/images/hero-canada-civic.webp',
      alt: 'Canadian civic limestone architecture at dawn',
      regionCode: 'CANADA',
      coordinates: '45.4215° N · 75.6972° W',
    }
  );
}

/**
 * Bespoke TrueNorth Prep emblem — geometric civic shield framing a 4-point
 * polar compass star (True North meridian). Replaces generic icon-library marks.
 */
export function TrueNorthCrestSvg({
  className = 'w-8 h-8',
  variant = 'dark',
}: {
  className?: string;
  variant?: 'dark' | 'light';
}) {
  const frameFill = variant === 'dark' ? '#0C192C' : '#FFFFFF';
  const strokeColor = variant === 'dark' ? '#E2E8F0' : '#0C192C';
  const starMain = variant === 'dark' ? '#FFFFFF' : '#0C192C';
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3L34 7.8V19.6C34 28.4 27.9 34.4 20 37C12.1 34.4 6 28.4 6 19.6V7.8L20 3Z"
        fill={frameFill}
        stroke={strokeColor}
        strokeOpacity={variant === 'dark' ? '0.28' : '0.18'}
        strokeWidth="1.4"
      />
      <path
        d="M20 6.2L30.8 9.9V19.4C30.8 26.5 25.9 31.3 20 33.5C14.1 31.3 9.2 26.5 9.2 19.4V9.9L20 6.2Z"
        stroke={strokeColor}
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <path d="M20 9.5L22.5 18.8L20 17.5L17.5 18.8L20 9.5Z" fill="#B4232C" />
      <path d="M20 29.5L17.7 21.2L20 22.3L22.3 21.2L20 29.5Z" fill={starMain} fillOpacity="0.72" />
      <path d="M29 19.8L21.5 21.6L22.4 19.8L21.5 18L29 19.8Z" fill={starMain} fillOpacity="0.88" />
      <path d="M11 19.8L18.5 18L17.6 19.8L18.5 21.6L11 19.8Z" fill={starMain} fillOpacity="0.88" />
      <circle cx="20" cy="19.8" r="1.75" fill={starMain} />
    </svg>
  );
}

/**
 * Ultra-subtle Canadian survey topographic contour lines for architectural depth
 * on stone paper or deep slate sections. Strictly non-interactive & pointer-events-none.
 */
export function TopographicContourBg({
  className = '',
  tone = 'light',
}: {
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const stroke = tone === 'dark' ? '#CBD5E1' : '#0C192C';
  return (
    <svg
      viewBox="0 0 1440 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <g stroke={stroke} strokeOpacity={tone === 'dark' ? '0.07' : '0.055'} strokeWidth="1">
        <path d="M-80 420C140 350 280 240 510 265C740 290 890 425 1130 375C1300 340 1400 250 1520 230" />
        <path d="M-80 370C160 295 315 190 545 220C775 250 925 380 1165 328C1330 292 1425 202 1520 185" />
        <path d="M-80 315C185 238 350 140 580 172C810 204 960 332 1200 280C1360 245 1445 152 1520 135" />
        <path d="M-80 255C210 182 385 90 618 122C850 154 995 280 1235 228C1385 196 1460 105 1520 88" />
        <path d="M-80 192C235 124 415 40 650 72C885 104 1030 226 1270 175C1405 146 1475 62 1520 42" />
        <path d="M-80 478C120 412 248 296 476 320C704 344 854 475 1094 425C1275 388 1378 296 1520 278" />
      </g>
    </svg>
  );
}

/**
 * Architectural Schematic 1 — Locked Timed Memory & Observation Protocol
 * Choreographed left-to-right 3-stage reveal on scroll into view.
 */
export function MemoryLockSchematicSvg() {
  const reduced = useReducedMotion();

  return (
    <motion.svg
      viewBox="0 0 460 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label="Three-stage locked observation diagram: study phase, permanent graphic lockout, and timed recall questions"
      initial={reduced ? undefined : 'hidden'}
      whileInView={reduced ? undefined : 'visible'}
      viewport={VIEWPORT_ONCE}
    >
      <rect width="460" height="190" rx="8" fill="#0C192C" />
      <g stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1">
        <line x1="0" y1="48" x2="460" y2="48" />
        <line x1="0" y1="142" x2="460" y2="142" />
        <line x1="154" y1="0" x2="154" y2="190" />
        <line x1="306" y1="0" x2="306" y2="190" />
      </g>

      {/* Stage 1: Study Window */}
      <motion.g
        variants={{
          hidden: { opacity: 0, x: -12 },
          visible: { opacity: 1, x: 0, transition: { duration: 0.45, delay: 0.05, ease: EASE_EDITORIAL } },
        }}
      >
        <rect x="20" y="34" width="114" height="100" rx="6" fill="#152640" stroke="#334155" />
        <rect x="32" y="48" width="44" height="14" rx="3" fill="#B4232C" />
        <text x="54" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="monospace" fontWeight="700">
          00:25
        </text>
        <circle cx="56" cy="84" r="10" fill="#475569" />
        <path d="M40 112C40 101 47 97 56 97C65 97 72 101 72 112" fill="#475569" />
        <rect x="82" y="76" width="40" height="16" rx="2" fill="#E2E8F0" />
        <text x="102" y="87" textAnchor="middle" fill="#0C192C" fontSize="7.5" fontFamily="monospace" fontWeight="700">
          KTR-492
        </text>
        <line x1="82" y1="102" x2="120" y2="102" stroke="#64748B" strokeWidth="2" />
        <line x1="82" y1="110" x2="110" y2="110" stroke="#475569" strokeWidth="2" />
        <text x="77" y="156" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="600">
          1. Study Graphic
        </text>
        <text x="77" y="170" textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="monospace">
          Countdown active
        </text>
      </motion.g>

      {/* Connector 1 -> 2 */}
      <motion.path
        d="M138 84H168"
        stroke="#94A3B8"
        strokeWidth="1.5"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 0.35, delay: 0.25, ease: EASE_EDITORIAL } },
        }}
      />
      <motion.polygon
        points="168,80 174,84 168,88"
        fill="#94A3B8"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 0.2, delay: 0.45 } },
        }}
      />

      {/* Stage 2: Sealed Lockout */}
      <motion.g
        variants={{
          hidden: { opacity: 0, y: 8 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.35, ease: EASE_EDITORIAL } },
        }}
      >
        <rect x="176" y="34" width="108" height="100" rx="6" fill="#0A1322" stroke="#B4232C" strokeOpacity="0.65" />
        <rect x="217" y="76" width="26" height="20" rx="3" stroke="#F87171" strokeWidth="1.8" />
        <path d="M222 76V69C222 64.5 225.5 61 230 61C234.5 61 238 64.5 238 69V76" stroke="#F87171" strokeWidth="1.8" />
        <circle cx="230" cy="86" r="2.2" fill="#F87171" />
        <text x="230" y="116" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontFamily="monospace" fontWeight="700">
          NO BACKTRACK
        </text>
        <text x="230" y="156" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="600">
          2. Visual Sealed
        </text>
        <text x="230" y="170" textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="monospace">
          Zero rewind / peek
        </text>
      </motion.g>

      {/* Connector 2 -> 3 */}
      <motion.path
        d="M288 84H318"
        stroke="#94A3B8"
        strokeWidth="1.5"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 0.35, delay: 0.55, ease: EASE_EDITORIAL } },
        }}
      />
      <motion.polygon
        points="318,80 324,84 318,88"
        fill="#94A3B8"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 0.2, delay: 0.72 } },
        }}
      />

      {/* Stage 3: Timed Recall MCQ */}
      <motion.g
        variants={{
          hidden: { opacity: 0, x: 12 },
          visible: { opacity: 1, x: 0, transition: { duration: 0.45, delay: 0.65, ease: EASE_EDITORIAL } },
        }}
      >
        <rect x="326" y="34" width="114" height="100" rx="6" fill="#152640" stroke="#334155" />
        <rect x="338" y="48" width="90" height="8" rx="2" fill="#64748B" fillOpacity="0.55" />
        <rect x="338" y="64" width="90" height="14" rx="3" fill="#0C192C" stroke="#334155" />
        <rect x="338" y="83" width="90" height="14" rx="3" fill="#14532D" stroke="#22C55E" strokeOpacity="0.6" />
        <rect x="338" y="102" width="90" height="14" rx="3" fill="#0C192C" stroke="#334155" />
        <circle cx="347" cy="90" r="3" fill="#4ADE80" />
        <line x1="355" y1="90" x2="414" y2="90" stroke="#DCFCE7" strokeWidth="2" />
        <text x="383" y="156" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="600">
          3. Timed Recall
        </text>
        <text x="383" y="170" textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="monospace">
          Unlocked on review
        </text>
      </motion.g>
    </motion.svg>
  );
}

/**
 * Architectural Schematic 2 — CBSA 60% Per-Competency Gate & OACP Negative-Marking Engine
 * Each bar animates cleanly via scaleX from left edge; 60% gate drops in cleanly.
 */
export function CompetencyGateSchematicSvg() {
  const reduced = useReducedMotion();
  const tracks = [
    { label: 'Reasoning & Manifests', pct: 84, pass: true },
    { label: 'Analytical Thinking', pct: 76, pass: true },
    { label: 'Client Service SJT', pct: 54, pass: false },
    { label: 'Writing & Editing', pct: 79, pass: true },
  ];

  return (
    <motion.svg
      viewBox="0 0 460 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label="Competency pass-gate bar diagram showing a 60 percent vertical threshold across four exam sections"
      initial={reduced ? undefined : 'hidden'}
      whileInView={reduced ? undefined : 'visible'}
      viewport={VIEWPORT_ONCE}
    >
      <rect width="460" height="190" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />

      {tracks.map((t, i) => {
        const y = 38 + i * 32;
        const barWidth = Math.round((t.pct / 100) * 250);
        return (
          <g key={t.label}>
            <text x="20" y={y + 12} fill="#1E293B" fontSize="10" fontWeight="600">
              {t.label}
            </text>
            <rect x="156" y={y + 2} width="250" height="14" rx="3" fill="#F1F5F9" />
            <motion.rect
              x="156"
              y={y + 2}
              width={barWidth}
              height="14"
              rx="3"
              fill={t.pass ? '#0C192C' : '#B4232C'}
              style={{ transformOrigin: '156px center' }}
              variants={{
                hidden: { scaleX: 0 },
                visible: {
                  scaleX: 1,
                  transition: { duration: 0.65, delay: 0.1 + i * 0.11, ease: EASE_EDITORIAL },
                },
              }}
            />
            <motion.text
              x="440"
              y={y + 12}
              textAnchor="end"
              fill={t.pass ? '#0C192C' : '#B4232C'}
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { duration: 0.3, delay: 0.35 + i * 0.11 } },
              }}
            >
              {t.pct}%
            </motion.text>
          </g>
        );
      })}

      {/* 60% vertical pass threshold line — draws downwards */}
      <motion.line
        x1="306"
        y1="22"
        x2="306"
        y2="164"
        stroke="#B4232C"
        strokeWidth="1.5"
        strokeDasharray="4 3"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 0.55, delay: 0.35, ease: EASE_EDITORIAL } },
        }}
      />
      <motion.g
        variants={{
          hidden: { opacity: 0, y: -4 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.35, delay: 0.45, ease: EASE_EDITORIAL } },
        }}
      >
        <rect x="275" y="8" width="62" height="16" rx="3" fill="#FEF2F2" stroke="#FECACA" />
        <text x="306" y="19" textAnchor="middle" fill="#991B1B" fontSize="8.5" fontFamily="monospace" fontWeight="700">
          60% GATE
        </text>
      </motion.g>

      <text x="20" y="176" fill="#64748B" fontSize="9" fontFamily="monospace">
        OVERALL AVG 73.3% · STATUS: HOLD — 1 COMPETENCY BELOW 60% MINIMUM
      </text>
    </motion.svg>
  );
}

/**
 * Architectural Schematic 3 — FSRS Spaced-Repetition Weak-Spot Retention Curve
 * The retention path draws fluidly across Day 1 → Day 21 on scroll.
 */
export function FsrsCurveSchematicSvg() {
  const reduced = useReducedMotion();

  return (
    <motion.svg
      viewBox="0 0 460 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label="FSRS spaced repetition retention curve across days 1, 3, 7, and 21"
      initial={reduced ? undefined : 'hidden'}
      whileInView={reduced ? undefined : 'visible'}
      viewport={VIEWPORT_ONCE}
    >
      <rect width="460" height="190" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
      <g stroke="#E2E8F0" strokeWidth="1">
        <line x1="48" y1="36" x2="432" y2="36" />
        <line x1="48" y1="76" x2="432" y2="76" />
        <line x1="48" y1="116" x2="432" y2="116" />
        <line x1="48" y1="152" x2="432" y2="152" />
      </g>
      <text x="38" y="40" textAnchor="end" fill="#64748B" fontSize="8.5" fontFamily="monospace">
        95%
      </text>
      <text x="38" y="80" textAnchor="end" fill="#64748B" fontSize="8.5" fontFamily="monospace">
        75%
      </text>
      <text x="38" y="120" textAnchor="end" fill="#64748B" fontSize="8.5" fontFamily="monospace">
        55%
      </text>

      {/* Unreviewed decay curve */}
      <motion.path
        d="M54 44 C115 62, 175 112, 260 132 C320 144, 380 147, 426 149"
        stroke="#B4232C"
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeDasharray="4 4"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 0.9, delay: 0.1, ease: EASE_EDITORIAL } },
        }}
      />

      {/* FSRS Scheduled Drill Sawtooth Recovery */}
      <motion.path
        d="M54 44 C82 54, 102 82, 128 96 L128 42 C166 49, 198 68, 232 76 L232 39 C286 43, 338 52, 424 58"
        stroke="#0C192C"
        strokeWidth="2.4"
        strokeLinejoin="round"
        variants={{
          hidden: { pathLength: 0, opacity: 0.2 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 1.15, delay: 0.22, ease: EASE_EDITORIAL } },
        }}
      />

      {/* Drill checkpoints */}
      {[
        { x: 54, y: 44, label: 'Day 1', delay: 0.2 },
        { x: 128, y: 42, label: 'Day 3 · Drill 1', delay: 0.5 },
        { x: 232, y: 39, label: 'Day 7 · Drill 2', delay: 0.8 },
        { x: 424, y: 58, label: 'Day 21 · Exam Ready', delay: 1.15 },
      ].map((pt) => (
        <motion.g
          key={pt.label}
          variants={{
            hidden: { opacity: 0, scale: 0.6 },
            visible: { opacity: 1, scale: 1, transition: { duration: 0.35, delay: pt.delay, ease: EASE_EDITORIAL } },
          }}
          style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
        >
          <circle cx={pt.x} cy={pt.y} r="4.5" fill="#B4232C" stroke="#FFFFFF" strokeWidth="1.5" />
          <text
            x={pt.x > 360 ? pt.x - 4 : pt.x}
            y="172"
            textAnchor={pt.x > 360 ? 'end' : pt.x < 70 ? 'start' : 'middle'}
            fill="#475569"
            fontSize="8.5"
            fontFamily="monospace"
            fontWeight="600"
          >
            {pt.label}
          </text>
        </motion.g>
      ))}
    </motion.svg>
  );
}

/**
 * Minimalist Canadian Jurisdictional Corridor Linework — draws West → East on scroll.
 */
export function CanadaCorridorMapSvg({ className = 'w-full h-auto' }: { className?: string }) {
  const reduced = useReducedMotion();
  const nodes = [
    { x: 90, y: 84, code: 'BC', label: 'ETHOS (JIBC)' },
    { x: 205, y: 74, code: 'AB', label: 'APCAT' },
    { x: 335, y: 88, code: 'SK / RCMP', label: 'OEA & SIGMA' },
    { x: 490, y: 102, code: 'ON', label: 'OACP SSPO' },
    { x: 635, y: 76, code: 'FED', label: 'CBSA OTEE' },
  ];

  return (
    <motion.svg
      viewBox="0 0 720 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Canadian national testing corridor from British Columbia to Federal ports"
      initial={reduced ? undefined : 'hidden'}
      whileInView={reduced ? undefined : 'visible'}
      viewport={VIEWPORT_ONCE}
    >
      <path d="M24 106 Q360 32 696 98" stroke="#0C192C" strokeOpacity="0.14" strokeWidth="1" />
      <path d="M24 62 Q360 116 696 52" stroke="#0C192C" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="3 5" />
      <motion.path
        d="M90 84 L205 74 L335 88 L490 102 L635 76"
        stroke="#0C192C"
        strokeOpacity="0.4"
        strokeWidth="1.6"
        variants={{
          hidden: { pathLength: 0 },
          visible: { pathLength: 1, transition: { duration: 1.0, ease: EASE_EDITORIAL } },
        }}
      />
      {nodes.map((n, i) => (
        <motion.g
          key={n.code}
          variants={{
            hidden: { opacity: 0, y: 6 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.4, delay: 0.15 + i * 0.14, ease: EASE_EDITORIAL },
            },
          }}
        >
          <circle cx={n.x} cy={n.y} r="10" fill="#B4232C" fillOpacity="0.12" />
          <circle cx={n.x} cy={n.y} r="4.5" fill="#0C192C" stroke="#F7F6F2" strokeWidth="1.5" />
          <text
            x={n.x}
            y={n.y - 16}
            textAnchor="middle"
            fill="#B4232C"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            {n.code}
          </text>
          <text x={n.x} y={n.y + 24} textAnchor="middle" fill="#1E293B" fontSize="11.5" fontWeight="600">
            {n.label}
          </text>
        </motion.g>
      ))}
    </motion.svg>
  );
}
