import { useState } from 'react';
import type { QuestionVisualData } from '../../../shared/types';

/** Interactive Ontario One-Way Patrol Street Grid SVG (Matches OACP Questions 11 & 12) */
export function OntarioStreetMapSvg({ title }: { title?: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
      {title && <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">{title}</p>}
      <svg
        viewBox="0 0 560 360"
        className="w-full h-auto rounded-lg bg-slate-50 border border-slate-200"
        role="img"
        aria-label="Downtown patrol street grid showing King St, Bay St, Queen Ave one-way westbound, Front Ave two-way, Civic Hospital, Transit Hub, Bank, Police Substation, and Central Park"
      >
        {/* Background city blocks */}
        <rect x="0" y="0" width="560" height="360" fill="#F1F5F9" />

        {/* Compass Rose */}
        <g transform="translate(505, 48)">
          <circle r="26" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <polygon points="0,-20 5,-4 -5,-4" fill="#B91C1C" />
          <polygon points="0,20 5,4 -5,4" fill="#64748B" />
          <text x="0" y="-29" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">N</text>
          <text x="0" y="37" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">S</text>
          <text x="33" y="4" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">E</text>
          <text x="-33" y="4" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">W</text>
        </g>

        {/* Horizontal Streets: Queen Ave (y=105) & Front Ave (y=235) */}
        <rect x="20" y="88" width="440" height="34" fill="#334155" />
        <rect x="20" y="218" width="440" height="34" fill="#334155" />

        {/* Vertical Streets: King St (x=155) & Bay St (x=345) */}
        <rect x="138" y="20" width="34" height="325" fill="#334155" />
        <rect x="328" y="20" width="34" height="325" fill="#334155" />

        {/* Street Center Dashes */}
        <line x1="25" y1="235" x2="455" y2="235" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="8 6" />
        <line x1="155" y1="25" x2="155" y2="340" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="8 6" />

        {/* ONE-WAY ARROWS: Queen Ave WESTBOUND (←) */}
        <g fill="#FDE047">
          <polygon points="235,105 252,97 252,102 285,102 285,108 252,108 252,113" />
          <polygon points="62,105 79,97 79,102 112,102 112,108 79,108 79,113" />
        </g>

        {/* ONE-WAY ARROWS: Bay St NORTHBOUND (↑) */}
        <g fill="#FDE047">
          <polygon points="345,148 337,165 342,165 342,196 348,196 348,165 353,165" />
          <polygon points="345,274 337,291 342,291 342,320 348,320 348,291 353,291" />
        </g>

        {/* Street Labels — Clean Non-Overlapping White Pill Badges */}
        <g>
          <rect x="182" y="131" width="136" height="20" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="250" y="144" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">
            QUEEN AVE · ONE-WAY ←
          </text>

          <rect x="186" y="260" width="128" height="20" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="250" y="273" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">
            FRONT AVE · TWO-WAY ↔
          </text>

          <rect x="178" y="168" width="92" height="20" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="224" y="181" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">
            ← KING ST (2-WAY)
          </text>

          <rect x="222" y="194" width="100" height="20" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="272" y="207" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">
            BAY ST (1-WAY ↑) →
          </text>
        </g>

        {/* Landmarks */}
        {/* Transit Hub: NE corner of Queen & King */}
        <rect x="186" y="22" width="128" height="48" rx="6" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.5" />
        <text x="250" y="43" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">Transit Hub</text>
        <text x="250" y="59" textAnchor="middle" fontSize="9.5" fill="#1D4ED8">(NE Queen &amp; King)</text>

        {/* Civic Hospital: NW corner of Front & King */}
        <rect x="24" y="150" width="104" height="54" rx="6" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="1.5" />
        <text x="76" y="174" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">Civic Hospital</text>
        <text x="76" y="190" textAnchor="middle" fontSize="9.5" fill="#B91C1C">(NW King &amp; Front)</text>

        {/* Bank: SE corner of Queen & Bay */}
        <rect x="380" y="130" width="108" height="54" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
        <text x="434" y="153" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#92400E">BANK (ALARM)</text>
        <text x="434" y="169" textAnchor="middle" fontSize="9.5" fill="#B45309">(SE Queen &amp; Bay)</text>

        {/* Central Park: East of Bay St below Front */}
        <rect x="380" y="264" width="108" height="54" rx="6" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.5" />
        <text x="434" y="288" textAnchor="middle" fontSize="11" fontWeight="700" fill="#166534">Central Park</text>
        <text x="434" y="303" textAnchor="middle" fontSize="9.5" fill="#15803D">(East of Bay St)</text>

        {/* Police Substation: South of Front Ave on King St (Start Cruiser Facing North) */}
        <rect x="24" y="274" width="104" height="58" rx="6" fill="#0B1628" stroke="#0B1628" />
        <text x="76" y="297" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">Police Substation</text>
        <text x="76" y="312" textAnchor="middle" fontSize="9.5" fill="#93C5FD">Cruiser Start ↑ N</text>

        {/* Cruiser marker on King St facing North */}
        <polygon points="155,286 147,304 163,304" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/** High-Detail RCMP Forensic Suspect Lineup & Vehicle BOLO SVG (Matches RCMP Memory Questions 1–4) */
export function RcmpSuspectLineupSvg() {
  return (
    <div className="bg-[#0B1628] text-white rounded-2xl border border-slate-700 p-4 sm:p-6 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-700">
        <div>
          <span className="inline-block px-2 py-0.5 rounded bg-red-600 text-[10px] font-bold tracking-wider uppercase">
            RCMP DIVISION E · URGENT BOLO
          </span>
          <h3 className="text-base sm:text-lg font-bold mt-1">Suspect Lineup &amp; Associated Vehicle</h3>
        </div>
        <span className="font-mono text-xs bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-amber-300">
          CASE #E-2026-884
        </span>
      </div>

      {/* 3 Suspect Mugshot Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {/* Suspect 1 */}
        <div className="bg-slate-900/90 border border-slate-700 rounded-xl p-3.5">
          <div className="text-[11px] font-mono text-slate-400 mb-2">SUSPECT #1 · 6&apos;0&quot; (183 cm)</div>
          <svg viewBox="0 0 180 140" className="w-full h-32 rounded-lg bg-slate-200 border border-slate-600 mb-2.5" role="img" aria-label="Suspect 1 Daniel Mercer wearing crimson baseball cap, charcoal jacket, with diagonal scar on right cheek">
            {/* Height lines */}
            <line x1="0" y1="30" x2="180" y2="30" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="0" y1="60" x2="180" y2="60" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="0" y1="90" x2="180" y2="90" stroke="#CBD5E1" strokeWidth="1" />
            {/* Charcoal Jacket shoulders */}
            <path d="M35,140 C38,104 60,96 90,96 C120,96 142,104 145,140 Z" fill="#334155" />
            <rect x="82" y="96" width="16" height="44" fill="#1E293B" />
            {/* Neck & Head */}
            <rect x="80" y="78" width="20" height="22" fill="#E6B89C" />
            <ellipse cx="90" cy="58" rx="23" ry="27" fill="#E6B89C" />
            {/* Crimson Baseball Cap */}
            <path d="M66,46 C66,24 114,24 114,46 Z" fill="#B91C1C" />
            <rect x="64" y="42" width="60" height="7" rx="3" fill="#991B1B" />
            {/* Eyes & Mouth */}
            <circle cx="81" cy="57" r="2.4" fill="#1E293B" />
            <circle cx="99" cy="57" r="2.4" fill="#1E293B" />
            <line x1="83" y1="73" x2="97" y2="73" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
            {/* Diagonal Scar on Right Cheek (viewer left = subject's right cheek) */}
            <line x1="72" y1="63" x2="80" y2="71" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <p className="font-bold text-sm text-white">Daniel Mercer</p>
          <ul className="text-xs text-slate-300 mt-1 space-y-0.5">
            <li>• Crimson cap &amp; charcoal jacket</li>
            <li className="text-amber-300 font-medium">• Mark: Diagonal scar across right cheek</li>
          </ul>
        </div>

        {/* Suspect 2 */}
        <div className="bg-slate-900/90 border border-slate-700 rounded-xl p-3.5">
          <div className="text-[11px] font-mono text-slate-400 mb-2">SUSPECT #2 · 5&apos;10&quot; (178 cm)</div>
          <svg viewBox="0 0 180 140" className="w-full h-32 rounded-lg bg-slate-200 border border-slate-600 mb-2.5" role="img" aria-label="Suspect 2 Owen Gallagher wearing rectangular eyeglasses and navy windbreaker">
            <line x1="0" y1="30" x2="180" y2="30" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="0" y1="60" x2="180" y2="60" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="0" y1="90" x2="180" y2="90" stroke="#CBD5E1" strokeWidth="1" />
            {/* Navy Windbreaker */}
            <path d="M35,140 C38,104 60,96 90,96 C120,96 142,104 145,140 Z" fill="#1E3A8A" />
            <line x1="90" y1="96" x2="90" y2="140" stroke="#93C5FD" strokeWidth="2" />
            {/* Neck & Head */}
            <rect x="80" y="78" width="20" height="22" fill="#F1C9A8" />
            <ellipse cx="90" cy="58" rx="22" ry="27" fill="#F1C9A8" />
            {/* Short brown hair */}
            <path d="M68,48 C68,26 112,26 112,48 C104,38 76,38 68,48 Z" fill="#78350F" />
            {/* Rectangular Eyeglasses */}
            <rect x="72" y="51" width="15" height="10" rx="2" fill="none" stroke="#0F172A" strokeWidth="2.2" />
            <rect x="93" y="51" width="15" height="10" rx="2" fill="none" stroke="#0F172A" strokeWidth="2.2" />
            <line x1="87" y1="56" x2="93" y2="56" stroke="#0F172A" strokeWidth="2" />
            <circle cx="80" cy="56" r="2" fill="#1E293B" />
            <circle cx="100" cy="56" r="2" fill="#1E293B" />
            <line x1="84" y1="73" x2="96" y2="73" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <p className="font-bold text-sm text-white">Owen Gallagher</p>
          <ul className="text-xs text-slate-300 mt-1 space-y-0.5">
            <li className="text-sky-300 font-medium">• Rectangular eyeglasses</li>
            <li>• Navy windbreaker jacket</li>
          </ul>
        </div>

        {/* Suspect 3 */}
        <div className="bg-slate-900/90 border border-slate-700 rounded-xl p-3.5">
          <div className="text-[11px] font-mono text-slate-400 mb-2">SUSPECT #3 · 5&apos;11&quot; (180 cm)</div>
          <svg viewBox="0 0 180 140" className="w-full h-32 rounded-lg bg-slate-200 border border-slate-600 mb-2.5" role="img" aria-label="Suspect 3 Tariq Haddad with full dark beard and olive utility vest">
            <line x1="0" y1="30" x2="180" y2="30" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="0" y1="60" x2="180" y2="60" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="0" y1="90" x2="180" y2="90" stroke="#CBD5E1" strokeWidth="1" />
            {/* Olive Vest over grey shirt */}
            <path d="M35,140 C38,104 60,96 90,96 C120,96 142,104 145,140 Z" fill="#4D7C0F" />
            <path d="M74,96 L90,126 L106,96 Z" fill="#E2E8F0" />
            {/* Neck & Head */}
            <rect x="80" y="78" width="20" height="22" fill="#C99674" />
            <ellipse cx="90" cy="58" rx="22" ry="27" fill="#C99674" />
            {/* Black Hair & Full Beard */}
            <path d="M68,47 C68,25 112,25 112,47 C104,38 76,38 68,47 Z" fill="#0F172A" />
            <path d="M68,62 C68,86 112,86 112,62 C108,74 72,74 68,62 Z" fill="#0F172A" />
            <circle cx="81" cy="56" r="2.3" fill="#0F172A" />
            <circle cx="99" cy="56" r="2.3" fill="#0F172A" />
            <line x1="84" y1="72" x2="96" y2="72" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p className="font-bold text-sm text-white">Tariq Haddad</p>
          <ul className="text-xs text-slate-300 mt-1 space-y-0.5">
            <li>• Full dark beard, no glasses</li>
            <li>• Olive utility vest over grey shirt</li>
          </ul>
        </div>
      </div>

      {/* Associated Vehicle Strip */}
      <div className="mt-4 bg-slate-900 border border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 140 60" className="w-28 h-12 shrink-0" role="img" aria-label="Silver 4-door sedan illustration">
            <path d="M14,40 L26,22 L52,16 L96,16 L116,26 L128,30 L128,44 L14,44 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            <polygon points="34,24 54,19 88,19 102,26 34,26" fill="#1E293B" />
            <circle cx="38" cy="44" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="104" cy="44" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
          </svg>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Associated Vehicle</p>
            <p className="text-sm font-bold text-white">Silver 4-Door Sedan</p>
            <p className="text-xs text-amber-300 mt-0.5">Last Seen: 23:40 hrs — Westbound on Hwy 1 near Exit 44</p>
          </div>
        </div>
        <div className="bg-white text-[#0B1628] rounded-lg border-2 border-blue-800 px-4 py-2 text-center shadow-sm shrink-0">
          <span className="block text-[9px] font-bold tracking-widest uppercase text-blue-800">CANADA · BC</span>
          <span className="font-mono font-extrabold text-xl tracking-widest">KTR-492</span>
        </div>
      </div>
    </div>
  );
}

/** Spatial Rotation & 3D Cube Net SVGs (Matches RCMP Spatial Questions 11 & 12) */
export function SpatialVisualSvg({ spatialKey, title }: { spatialKey?: string; title?: string }) {
  if (spatialKey === 'rcmp_cube_1') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        {title && <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">{title}</p>}
        <svg viewBox="0 0 360 280" className="w-full max-w-sm mx-auto h-auto" role="img" aria-label="Unfolded 6-face cube net with Star at top, Circle below Star, Diamond below Circle, Cross at bottom, Triangle on left wing, and Square on right wing">
          {/* Cross Net: 4 vertical spine faces at x=150 (y=15,75,135,195), left wing at (90,75), right wing at (210,75) */}
          {[
            { x: 150, y: 15, sym: '★', fill: '#FEE2E2', color: '#B91C1C' },
            { x: 90, y: 75, sym: '▲', fill: '#F8FAFC', color: '#0F172A' },
            { x: 150, y: 75, sym: '●', fill: '#F8FAFC', color: '#0F172A' },
            { x: 210, y: 75, sym: '■', fill: '#F8FAFC', color: '#0F172A' },
            { x: 150, y: 135, sym: '◆', fill: '#F8FAFC', color: '#0F172A' },
            { x: 150, y: 195, sym: '✚', fill: '#F8FAFC', color: '#0F172A' },
          ].map((face, i) => (
            <g key={i}>
              <rect x={face.x} y={face.y} width="60" height="60" fill={face.fill} stroke="#334155" strokeWidth="2" />
              <text
                x={face.x + 30}
                y={face.y + 39}
                textAnchor="middle"
                fontSize="26"
                fontWeight="700"
                fill={face.color}
              >
                {face.sym}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Default: rcmp_rot_1 — 90° Clockwise 2D Mental Rotation (with crisp white directional arrow + crimson dot)
  const LShape = ({ transform, flip = false }: { transform: string; flip?: boolean }) => (
    <g transform={transform}>
      <g transform={flip ? 'scale(-1, 1)' : undefined}>
        <path d="M-16,-28 L0,-28 L0,12 L24,12 L24,28 L-16,28 Z" fill="#0B1628" stroke="#334155" strokeWidth="2" />
        {/* White upward tactical arrow along the vertical stem */}
        <line x1="-8" y1="6" x2="-8" y2="-16" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="-8,-22 -13,-13 -3,-13" fill="#FFFFFF" />
        {/* Crimson elbow marker */}
        <circle cx="8" cy="4" r="5" fill="#DC2626" />
      </g>
    </g>
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      {title && <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">{title}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-center">
        <div className="sm:col-span-1 flex flex-col items-center p-3 rounded-lg bg-slate-100 border border-slate-300">
          <span className="text-[11px] font-bold uppercase text-slate-600 mb-1">Reference</span>
          <svg viewBox="-40 -40 80 80" className="w-20 h-20">
            <LShape transform="rotate(0)" />
          </svg>
        </div>
        <div className="sm:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: 'Figure A', rot: -90, flip: false },
            { label: 'Figure B', rot: 90, flip: false },
            { label: 'Figure C', rot: 0, flip: true },
            { label: 'Figure D', rot: 180, flip: false },
          ].map((opt) => (
            <div key={opt.label} className="flex flex-col items-center p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-800 mb-1">{opt.label}</span>
              <svg viewBox="-40 -40 80 80" className="w-20 h-20">
                <LShape transform={`rotate(${opt.rot})`} flip={opt.flip} />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Play-Once ETHOS Crime Scene CCTV Storyboard Visuals */
export function EthosCrimeFrameSvg({
  sceneKey,
  timestamp,
  caption,
}: {
  sceneKey: string;
  timestamp: string;
  caption: string;
}) {
  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-slate-700 overflow-hidden shadow-xl">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 font-mono text-xs">
        <span className="inline-flex items-center gap-2 text-red-400 font-bold">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          CAM-02 · PACIFIC CORNER MART (PLAY-ONCE)
        </span>
        <span className="text-emerald-300">{timestamp} PST</span>
      </div>

      <svg viewBox="0 0 640 240" className="w-full h-56 sm:h-64 bg-slate-900" role="img" aria-label={caption}>
        {/* Subtle CCTV scanlines */}
        <rect x="0" y="0" width="640" height="240" fill="#0F172A" />
        <line x1="0" y1="185" x2="640" y2="185" stroke="#334155" strokeWidth="2" />

        {sceneKey === 'ethos_frame_1' && (
          <g>
            {/* South Glass Entrance Doors */}
            <rect x="50" y="40" width="120" height="145" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
            <text x="110" y="30" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="700">SOUTH ENTRANCE</text>
            {/* Suspect in burgundy hoodie + black mask + white shoes */}
            <circle cx="240" cy="80" r="18" fill="#7F1D1D" />
            <rect x="228" y="79" width="24" height="10" rx="2" fill="#020617" />
            <rect x="220" y="98" width="40" height="48" rx="8" fill="#881337" />
            <rect x="224" y="146" width="13" height="32" fill="#1E293B" />
            <rect x="243" y="146" width="13" height="32" fill="#1E293B" />
            <rect x="220" y="176" width="19" height="9" rx="3" fill="#F8FAFC" />
            <rect x="242" y="176" width="19" height="9" rx="3" fill="#F8FAFC" />
            <text x="430" y="108" textAnchor="middle" fill="#E2E8F0" fontSize="14" fontWeight="700">BURGUNDY HOODIE · BLACK MASK</text>
            <text x="430" y="130" textAnchor="middle" fill="#94A3B8" fontSize="12">WHITE RUNNING SHOES · SOUTH DOORS</text>
          </g>
        )}

        {sceneKey === 'ethos_frame_2' && (
          <g>
            {/* Checkout Counter */}
            <rect x="380" y="110" width="210" height="75" fill="#334155" stroke="#64748B" strokeWidth="2" />
            <text x="485" y="152" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="700">CLERK #2 REGISTER</text>
            {/* Knocked-over yellow wet-floor cone */}
            <polygon points="295,184 345,168 338,186" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
            <text x="320" y="205" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="700">WET-FLOOR CONE KNOCKED OVER</text>
            {/* Suspect holding black crowbar in LEFT hand */}
            <circle cx="235" cy="80" r="18" fill="#881337" />
            <rect x="215" y="98" width="40" height="50" rx="8" fill="#881337" />
            <line x1="255" y1="112" x2="298" y2="96" stroke="#881337" strokeWidth="9" strokeLinecap="round" />
            <path d="M294,96 L326,80 L334,88" stroke="#020617" strokeWidth="6" fill="none" strokeLinecap="round" />
            <text x="150" y="78" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="700">LEFT HAND:</text>
            <text x="150" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">BLACK CROWBAR</text>
          </g>
        )}

        {sceneKey === 'ethos_frame_3' && (
          <g>
            {/* Blue Reusable Grocery Tote + $420 Cash */}
            <rect x="190" y="88" width="120" height="88" rx="8" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2.5" />
            <path d="M218,88 C218,62 282,62 282,88" fill="none" stroke="#93C5FD" strokeWidth="4" />
            <text x="250" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800">$420 CAD</text>
            <text x="250" y="160" textAnchor="middle" fill="#BFDBFE" fontSize="11">BLUE REUSABLE TOTE</text>
            {/* Left Wrist Compass Tattoo Close-Up */}
            <circle cx="470" cy="122" r="46" fill="#E6B89C" stroke="#F8FAFC" strokeWidth="2" />
            <circle cx="470" cy="122" r="24" fill="none" stroke="#0F172A" strokeWidth="2" />
            <polygon points="470,96 476,122 470,148 464,122" fill="#0F172A" />
            <polygon points="444,122 470,116 496,122 470,128" fill="#0F172A" />
            <text x="470" y="192" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="700">LEFT WRIST COMPASS TATTOO</text>
          </g>
        )}

        {sceneKey === 'ethos_frame_4' && (
          <g>
            {/* Direction Arrow WEST */}
            <polygon points="75,65 115,45 115,57 220,57 220,73 115,73 115,85" fill="#FDE047" />
            <text x="155" y="40" textAnchor="middle" fill="#FDE047" fontSize="13" fontWeight="800">FLEES WEST — OAK LANE</text>
            {/* Silver Hatchback with broken right headlight + Passenger Side entry */}
            <path d="M260,152 L285,112 L345,102 L445,102 L472,126 L490,132 L490,164 L260,164 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
            <polygon points="295,116 348,108 436,108 456,126 295,126" fill="#1E293B" />
            <circle cx="315" cy="164" r="16" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="445" cy="164" r="16" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            {/* Broken Right Headlight X */}
            <circle cx="268" cy="144" r="8" fill="#EF4444" />
            <text x="268" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">✕</text>
            <text x="255" y="196" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="700">BROKEN RIGHT HEADLIGHT</text>
            {/* License plate badge */}
            <rect x="505" y="116" width="112" height="44" rx="6" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2" />
            <text x="561" y="131" textAnchor="middle" fill="#1D4ED8" fontSize="9" fontWeight="700">BRITISH COLUMBIA</text>
            <text x="561" y="150" textAnchor="middle" fill="#0B1628" fontSize="14" fontWeight="800" fontFamily="monospace">BC-742-KMV</text>
            <text x="415" y="88" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="700">ENTERS PASSENGER SIDE</text>
          </g>
        )}
      </svg>

      <div className="px-5 py-4 bg-slate-900/95 border-t border-slate-800 text-sm text-slate-100 leading-relaxed">
        {caption}
      </div>
    </div>
  );
}

/** Interactive Question Visual Renderer (Maps, CBSA Cargo Tables, Spatial Nets, Witness Statements, Passages) */
export function QuestionVisualRenderer({ visual }: { visual: QuestionVisualData }) {
  const [checkedRows, setCheckedRows] = useState<Record<number, boolean>>({});

  if (visual.kind === 'street_map') {
    return <OntarioStreetMapSvg title={visual.title} />;
  }

  if (visual.kind === 'spatial_rotation') {
    return <SpatialVisualSvg spatialKey={visual.spatialKey} title={visual.title} />;
  }

  if (visual.kind === 'manifest_table') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {visual.title || 'Inspection Data Table'}
          </h4>
          <span className="text-[11px] text-slate-500">Click any row to highlight / mark checked</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0B1628] text-white">
                {(visual.headers ?? []).map((h) => (
                  <th key={h} className="px-2.5 py-2 font-semibold leading-tight">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(visual.rows ?? []).map((row, idx) => {
                const marked = Boolean(checkedRows[idx]);
                return (
                  <tr
                    key={idx}
                    onClick={() => setCheckedRows((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    className={`border-b border-slate-200 cursor-pointer transition-colors ${
                      marked ? 'bg-amber-50' : idx % 2 === 0 ? 'bg-white hover:bg-slate-50' : 'bg-slate-50/70 hover:bg-slate-100'
                    }`}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-2.5 py-2 leading-snug ${
                          cIdx === 0
                            ? 'font-mono font-semibold text-slate-900 whitespace-nowrap'
                            : cell.includes('-')
                              ? 'font-mono font-semibold text-slate-900'
                              : 'text-slate-700'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visual.rules && visual.rules.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700">Screening Protocol Rules</p>
            {visual.rules.map((r, i) => (
              <p key={i} className="text-xs sm:text-sm text-slate-800 leading-snug">
                • {r}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (visual.kind === 'witness_summary' || visual.kind === 'passage_edit') {
    return (
      <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 sm:p-5 space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
          {visual.title || 'Source Excerpt'}
        </p>
        <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-serif italic">
          {visual.passageText}
        </p>
      </div>
    );
  }

  return null;
}
