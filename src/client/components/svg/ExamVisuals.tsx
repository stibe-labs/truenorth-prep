import { useState } from 'react';
import type {
  CollisionDiagramSpec,
  CoordGridSpec,
  DataChartSpec,
  DynamicCubeNetSpec,
  DynamicRotationSpec,
  DynamicStreetGridSpec,
  InboxMessageSpec,
  MemoryStimulus,
  QuestionVisualData,
  VisualSpotDiffSpec,
} from '../../../shared/types';

const LANDMARK_TONES = {
  blue: { fill: '#DBEAFE', stroke: '#1D4ED8', title: '#1E3A8A', sub: '#1D4ED8' },
  red: { fill: '#FEE2E2', stroke: '#B91C1C', title: '#991B1B', sub: '#B91C1C' },
  amber: { fill: '#FEF3C7', stroke: '#B45309', title: '#92400E', sub: '#B45309' },
  green: { fill: '#DCFCE7', stroke: '#15803D', title: '#166534', sub: '#15803D' },
  navy: { fill: '#0B1628', stroke: '#0B1628', title: '#FFFFFF', sub: '#93C5FD' },
} as const;

/** Dynamic Data-Driven Patrol Street Grid SVG (Supports 100+ BFS-Verified One-Way Grids) */
function DynamicStreetGridSvg({ grid, title }: { grid: DynamicStreetGridSpec; title?: string }) {
  // Fixed crisp 2x2 intersection grid geometry matching OntarioStreetMapSvg layout
  const aveYs = [105, 235];
  const stXs = [155, 345];
  const slotX = [24, 186, 380];
  const slotW = [104, 128, 108];
  const slotY = [22, 146, 272];
  const slotH = [52, 54, 54];

  const ave0 = grid.avenues[0] ?? { name: 'Queen Ave', dir: 'west' as const };
  const ave1 = grid.avenues[1] ?? { name: 'Front Ave', dir: 'two-way' as const };
  const st0 = grid.streets[0] ?? { name: 'King St', dir: 'two-way' as const };
  const st1 = grid.streets[1] ?? { name: 'Bay St', dir: 'north' as const };

  const dirTag = (d: string) =>
    d === 'west'
      ? '1-WAY ←'
      : d === 'east'
        ? '1-WAY →'
        : d === 'north'
          ? '1-WAY ↑'
          : d === 'south'
            ? '1-WAY ↓'
            : '2-WAY';

  const startX = stXs[grid.startMarker?.streetIdx ?? 0] ?? 155;
  const startY = grid.startMarker?.avenueIdx === 0 ? 52 : grid.startMarker?.avenueIdx === 1 ? 172 : 298;
  const rotMap = { N: 0, E: 90, S: 180, W: 270 } as const;
  const startRot = rotMap[grid.startMarker?.facing ?? 'N'];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
      {title && <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">{title}</p>}
      <svg
        viewBox="0 0 560 360"
        className="w-full h-auto rounded-lg bg-slate-50 border border-slate-200"
        role="img"
        aria-label={`Patrol street grid with ${ave0.name} (${ave0.dir}), ${ave1.name} (${ave1.dir}), ${st0.name} (${st0.dir}), and ${st1.name} (${st1.dir})`}
      >
        <rect x="0" y="0" width="560" height="360" fill="#F1F5F9" />

        {/* Compass Rose */}
        <g transform="translate(514, 48)">
          <circle r="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <polygon points="0,-18 4.5,-3.5 -4.5,-3.5" fill="#B91C1C" />
          <polygon points="0,18 4.5,3.5 -4.5,3.5" fill="#64748B" />
          <text x="0" y="-27" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">N</text>
          <text x="0" y="34" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">S</text>
          <text x="30" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">E</text>
          <text x="-30" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">W</text>
        </g>

        {/* Horizontal Avenues */}
        <rect x="20" y={aveYs[0] - 17} width="462" height="34" fill="#334155" />
        <rect x="20" y={aveYs[1] - 17} width="462" height="34" fill="#334155" />

        {/* Vertical Streets */}
        <rect x={stXs[0] - 17} y="16" width="34" height="328" fill="#334155" />
        <rect x={stXs[1] - 17} y="16" width="34" height="328" fill="#334155" />

        {/* Avenue markings */}
        {[ave0, ave1].map((ave, idx) => {
          const y = aveYs[idx];
          if (ave.dir === 'two-way') {
            return (
              <line
                key={ave.name}
                x1="25"
                y1={y}
                x2="475"
                y2={y}
                stroke="#F8FAFC"
                strokeWidth="1.5"
                strokeDasharray="8 6"
              />
            );
          }
          const isWest = ave.dir === 'west';
          return (
            <g key={ave.name} fill="#FDE047">
              {[86, 252].map((cx) =>
                isWest ? (
                  <polygon
                    key={cx}
                    points={`${cx - 24},${y} ${cx - 7},${y - 8} ${cx - 7},${y - 3} ${cx + 26},${y - 3} ${cx + 26},${y + 3} ${cx - 7},${y + 3} ${cx - 7},${y + 8}`}
                  />
                ) : (
                  <polygon
                    key={cx}
                    points={`${cx + 24},${y} ${cx + 7},${y - 8} ${cx + 7},${y - 3} ${cx - 26},${y - 3} ${cx - 26},${y + 3} ${cx + 7},${y + 3} ${cx + 7},${y + 8}`}
                  />
                )
              )}
            </g>
          );
        })}

        {/* Street markings */}
        {[st0, st1].map((st, idx) => {
          const x = stXs[idx];
          if (st.dir === 'two-way') {
            return (
              <line
                key={st.name}
                x1={x}
                y1="22"
                x2={x}
                y2="340"
                stroke="#F8FAFC"
                strokeWidth="1.5"
                strokeDasharray="8 6"
              />
            );
          }
          const isNorth = st.dir === 'north';
          return (
            <g key={st.name} fill="#FDE047">
              {[172, 294].map((cy) =>
                isNorth ? (
                  <polygon
                    key={cy}
                    points={`${x},${cy - 22} ${x - 8},${cy - 6} ${x - 3},${cy - 6} ${x - 3},${cy + 24} ${x + 3},${cy + 24} ${x + 3},${cy - 6} ${x + 8},${cy - 6}`}
                  />
                ) : (
                  <polygon
                    key={cy}
                    points={`${x},${cy + 22} ${x - 8},${cy + 6} ${x - 3},${cy + 6} ${x - 3},${cy - 24} ${x + 3},${cy - 24} ${x + 3},${cy + 6} ${x + 8},${cy + 6}`}
                  />
                )
              )}
            </g>
          );
        })}

        {/* Street & Avenue Clean Pill Badges */}
        <g>
          <rect x="179" y="125" width="142" height="18" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="250" y="137" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#0F172A">
            {ave0.name.toUpperCase()} · {dirTag(ave0.dir)}
          </text>

          <rect x="179" y="255" width="142" height="18" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="250" y="267" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#0F172A">
            {ave1.name.toUpperCase()} · {dirTag(ave1.dir)}
          </text>

          <rect x="180" y="200" width="140" height="17" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="250" y="211.5" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#0F172A">
            ← {st0.name.toUpperCase()} ({dirTag(st0.dir)})
          </text>

          <rect x="180" y="280" width="140" height="17" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <text x="250" y="291.5" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#0F172A">
            {st1.name.toUpperCase()} ({dirTag(st1.dir)}) →
          </text>
        </g>

        {/* Landmarks */}
        {grid.landmarks.map((lm) => {
          const x = slotX[Math.min(2, Math.max(0, lm.col))];
          const y = slotY[Math.min(2, Math.max(0, lm.row))];
          const w = slotW[Math.min(2, Math.max(0, lm.col))];
          const h = slotH[Math.min(2, Math.max(0, lm.row))];
          const tone = LANDMARK_TONES[lm.tone] ?? LANDMARK_TONES.blue;
          return (
            <g key={`${lm.name}-${lm.col}-${lm.row}`}>
              <rect x={x} y={y} width={w} height={h} rx="6" fill={tone.fill} stroke={tone.stroke} strokeWidth="1.5" />
              <text x={x + w / 2} y={y + 22} textAnchor="middle" fontSize="10.2" fontWeight="700" fill={tone.title}>
                {lm.name}
              </text>
              <text x={x + w / 2} y={y + 37} textAnchor="middle" fontSize="8.6" fill={tone.sub}>
                {lm.sublabel}
              </text>
            </g>
          );
        })}

        {/* Cruiser Start Marker */}
        {grid.startMarker && (
          <g transform={`translate(${startX}, ${startY}) rotate(${startRot})`}>
            <polygon points="0,-11 -8,8 8,8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
}

/** Interactive Ontario One-Way Patrol Street Grid SVG (Supports Legacy + Dynamic Street Grids) */
export function OntarioStreetMapSvg({
  title,
  streetGrid,
}: {
  title?: string;
  streetGrid?: DynamicStreetGridSpec;
}) {
  if (streetGrid) {
    return <DynamicStreetGridSvg grid={streetGrid} title={title} />;
  }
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

/** High-Detail RCMP Forensic Suspect Lineup & Vehicle BOLO SVG (Supports Legacy + 20 Dynamic BOLO Exhibits) */
export function RcmpSuspectLineupSvg({ stimulus }: { stimulus?: MemoryStimulus | null }) {
  if (stimulus?.suspects && stimulus.suspects.length > 0 && stimulus.vehicle) {
    const v = stimulus.vehicle;
    return (
      <div className="bg-[#0B1628] text-white rounded-2xl border border-slate-700 p-4 sm:p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-700">
          <div>
            <span className="inline-block px-2 py-0.5 rounded bg-red-600 text-[10px] font-bold tracking-wider uppercase">
              RCMP URGENT BOLO BRIEFING
            </span>
            <h3 className="text-base sm:text-lg font-bold mt-1">{stimulus.title}</h3>
          </div>
          {stimulus.caseNumber && (
            <span className="font-mono text-xs bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-amber-300">
              {stimulus.caseNumber}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {stimulus.suspects.map((s) => (
            <div key={s.name} className="bg-slate-900/90 border border-slate-700 rounded-xl p-3.5">
              <div className="text-[11px] font-mono text-slate-400 mb-2">
                SUSPECT #{s.number} · {s.height}
              </div>
              <svg
                viewBox="0 0 180 140"
                className="w-full h-32 rounded-lg bg-slate-200 border border-slate-600 mb-2.5"
                role="img"
                aria-label={`Suspect ${s.number} ${s.name}, ${s.height}, ${s.jacketLabel}, ${s.markLabel}`}
              >
                <line x1="0" y1="30" x2="180" y2="30" stroke="#CBD5E1" strokeWidth="1" />
                <line x1="0" y1="60" x2="180" y2="60" stroke="#CBD5E1" strokeWidth="1" />
                <line x1="0" y1="90" x2="180" y2="90" stroke="#CBD5E1" strokeWidth="1" />
                <path d="M35,140 C38,104 60,96 90,96 C120,96 142,104 145,140 Z" fill={s.jacketColor} />
                <line x1="90" y1="96" x2="90" y2="140" stroke="#E2E8F0" strokeOpacity="0.4" strokeWidth="2" />
                <rect x="80" y="78" width="20" height="22" fill={s.skinTone} />
                <ellipse cx="90" cy="58" rx="22" ry="27" fill={s.skinTone} />
                {s.hatColor ? (
                  <>
                    <path d="M66,46 C66,24 114,24 114,46 Z" fill={s.hatColor} />
                    <rect x="64" y="42" width="60" height="7" rx="3" fill={s.hatColor} />
                  </>
                ) : (
                  <path d="M68,47 C68,25 112,25 112,47 C104,37 76,37 68,47 Z" fill={s.hairColor} />
                )}
                {s.beard && (
                  <path d="M68,62 C68,86 112,86 112,62 C108,74 72,74 68,62 Z" fill={s.hairColor} />
                )}
                {s.glasses && (
                  <g fill="none" stroke="#0F172A" strokeWidth="2.2">
                    <rect x="72" y="51" width="15" height="10" rx="2" />
                    <rect x="93" y="51" width="15" height="10" rx="2" />
                    <line x1="87" y1="56" x2="93" y2="56" />
                  </g>
                )}
                <circle cx="81" cy="56" r="2.3" fill="#0F172A" />
                <circle cx="99" cy="56" r="2.3" fill="#0F172A" />
                <line x1="84" y1="73" x2="96" y2="73" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
                {s.scarSide === 'right' && (
                  <line x1="72" y1="63" x2="80" y2="71" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
                )}
                {s.scarSide === 'left' && (
                  <line x1="100" y1="63" x2="108" y2="71" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
                )}
              </svg>
              <p className="font-bold text-sm text-white">{s.name}</p>
              <ul className="text-xs text-slate-300 mt-1 space-y-0.5">
                <li>• {s.jacketLabel}</li>
                <li className="text-amber-300 font-medium">• {s.markLabel}</li>
                {s.notes.map((n) => (
                  <li key={n}>• {n}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-4 bg-slate-900 border border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 140 60" className="w-28 h-12 shrink-0" role="img" aria-label={v.bodyLabel}>
              <path
                d="M14,40 L26,22 L52,16 L96,16 L116,26 L128,30 L128,44 L14,44 Z"
                fill={v.colorHex}
                stroke="#475569"
                strokeWidth="2"
              />
              <polygon points="34,24 54,19 88,19 102,26 34,26" fill="#1E293B" />
              <circle cx="38" cy="44" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
              <circle cx="104" cy="44" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
            </svg>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Associated Vehicle</p>
              <p className="text-sm font-bold text-white">{v.bodyLabel}</p>
              <p className="text-xs text-amber-300 mt-0.5">{v.lastSeen}</p>
            </div>
          </div>
          <div className="bg-white text-[#0B1628] rounded-lg border-2 border-blue-800 px-4 py-2 text-center shadow-sm shrink-0">
            <span className="block text-[9px] font-bold tracking-widest uppercase text-blue-800">
              CANADA · {v.plateProvince}
            </span>
            <span className="font-mono font-extrabold text-xl tracking-widest">{v.plateNumber}</span>
          </div>
        </div>
      </div>
    );
  }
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

/** Spatial Rotation & 3D Cube Net SVGs (Supports Legacy + Data-Driven Dynamic Spatial Puzzles) */
export function SpatialVisualSvg({
  spatialKey,
  title,
  cubeNet,
  rotation2d,
}: {
  spatialKey?: string;
  title?: string;
  cubeNet?: DynamicCubeNetSpec;
  rotation2d?: DynamicRotationSpec;
}) {
  if (cubeNet && cubeNet.faces.length === 6) {
    const coords = [
      { x: 150, y: 15 },
      { x: 90, y: 75 },
      { x: 150, y: 75 },
      { x: 210, y: 75 },
      { x: 150, y: 135 },
      { x: 150, y: 195 },
    ];
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        {title && <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">{title}</p>}
        <svg
          viewBox="0 0 360 280"
          className="w-full max-w-sm mx-auto h-auto"
          role="img"
          aria-label={`Unfolded 6-face cube net with symbols ${cubeNet.faces.map((f) => f.sym).join(', ')}`}
        >
          {cubeNet.faces.map((face, i) => (
            <g key={i}>
              <rect
                x={coords[i].x}
                y={coords[i].y}
                width="60"
                height="60"
                fill={face.highlight ? '#FEE2E2' : '#F8FAFC'}
                stroke="#334155"
                strokeWidth="2"
              />
              <text
                x={coords[i].x + 30}
                y={coords[i].y + 39}
                textAnchor="middle"
                fontSize="24"
                fontWeight="700"
                fill={face.highlight ? '#B91C1C' : '#0F172A'}
              >
                {face.sym}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (rotation2d) {
    const ShapeGlyph = ({
      shape,
      transform,
      flip = false,
    }: {
      shape: DynamicRotationSpec['shape'];
      transform: string;
      flip?: boolean;
    }) => (
      <g transform={transform}>
        <g transform={flip ? 'scale(-1, 1)' : undefined}>
          {shape === 'L' && (
            <path d="M-16,-28 L0,-28 L0,12 L24,12 L24,28 L-16,28 Z" fill="#0B1628" stroke="#334155" strokeWidth="2" />
          )}
          {shape === 'F' && (
            <path
              d="M-18,-28 L20,-28 L20,-14 L-4,-14 L-4,-4 L14,-4 L14,10 L-4,10 L-4,28 L-18,28 Z"
              fill="#0B1628"
              stroke="#334155"
              strokeWidth="2"
            />
          )}
          {shape === 'P' && (
            <path
              d="M-18,-28 L14,-28 L22,-20 L22,0 L14,8 L-4,8 L-4,28 L-18,28 Z M-4,-16 L-4,-4 L8,-4 L8,-16 Z"
              fillRule="evenodd"
              fill="#0B1628"
              stroke="#334155"
              strokeWidth="2"
            />
          )}
          {shape === 'Z' && (
            <path
              d="M-24,-24 L14,-24 L14,-10 L-4,10 L24,10 L24,24 L-22,24 L-22,10 L-4,-10 L-24,-10 Z"
              fill="#0B1628"
              stroke="#334155"
              strokeWidth="2"
            />
          )}
          {shape === 'T' && (
            <path
              d="M-24,-26 L24,-26 L24,-10 L8,-10 L8,26 L-8,26 L-8,-10 L-24,-10 Z"
              fill="#0B1628"
              stroke="#334155"
              strokeWidth="2"
            />
          )}
          {/* Directional crimson beacon marker on asymmetric corner */}
          <circle cx="10" cy="-18" r="5" fill="#DC2626" />
          <circle cx="-10" cy="18" r="4" fill="#FDE047" />
        </g>
      </g>
    );

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        {title && <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">{title}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-center">
          <div className="sm:col-span-1 flex flex-col items-center p-3 rounded-lg bg-slate-100 border border-slate-300">
            <span className="text-[11px] font-bold uppercase text-slate-600 mb-1">Reference</span>
            <svg viewBox="-40 -40 80 80" className="w-20 h-20" role="img" aria-label={`Reference ${rotation2d.shape} shape`}>
              <ShapeGlyph shape={rotation2d.shape} transform={`rotate(${rotation2d.baseRot ?? 0})`} />
            </svg>
          </div>
          <div className="sm:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {rotation2d.options.map((opt) => (
              <div
                key={opt.label}
                className="flex flex-col items-center p-3 rounded-lg bg-slate-50 border border-slate-200"
              >
                <span className="text-xs font-bold text-slate-800 mb-1">{opt.label}</span>
                <svg viewBox="-40 -40 80 80" className="w-20 h-20" role="img" aria-label={opt.label}>
                  <ShapeGlyph shape={rotation2d.shape} transform={`rotate(${(rotation2d.baseRot ?? 0) + opt.rot})`} flip={opt.flip} />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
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

/** Play-Once ETHOS Crime Scene CCTV Storyboard Visuals (Supports Legacy + Dynamic Multi-Case CCTV Feeds) */
export function EthosCrimeFrameSvg({
  sceneKey,
  timestamp,
  caption,
  cameraLabel,
  badgeText,
  accentColor,
  detailChips,
}: {
  sceneKey: string;
  timestamp: string;
  caption: string;
  cameraLabel?: string;
  badgeText?: string;
  accentColor?: string;
  detailChips?: string[];
}) {
  const isLegacy =
    sceneKey === 'ethos_frame_1' ||
    sceneKey === 'ethos_frame_2' ||
    sceneKey === 'ethos_frame_3' ||
    sceneKey === 'ethos_frame_4';

  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-slate-700 overflow-hidden shadow-xl">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 font-mono text-xs">
        <span className="inline-flex items-center gap-2 text-red-400 font-bold">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          {cameraLabel || 'CAM-02 · PACIFIC CORNER MART (PLAY-ONCE)'}
        </span>
        <span className="text-emerald-300">{timestamp} PST</span>
      </div>

      {!isLegacy ? (
        <div className="relative bg-slate-900 px-5 py-7 sm:py-9 border-b border-slate-800 overflow-hidden">
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(148,163,184,0.22) 0px, rgba(148,163,184,0.22) 1px, transparent 1px, transparent 4px)',
            }}
          />
          <div className="relative max-w-2xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="px-2.5 py-1 rounded font-mono text-[11px] font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: accentColor || '#B4232C' }}
              >
                {badgeText || 'LIVE OBSERVATION FEED'}
              </span>
              <span className="font-mono text-[11px] text-slate-400">REC ● NO PAUSE / NO REWIND</span>
            </div>
            {detailChips && detailChips.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {detailChips.map((chip) => (
                  <span
                    key={chip}
                    className="px-3 py-1.5 rounded-lg bg-slate-800/95 border border-slate-700 font-mono text-xs font-semibold text-amber-200"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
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
      )}

      <div className="px-5 py-4 bg-slate-900/95 border-t border-slate-800 text-sm text-slate-100 leading-relaxed">
        {caption}
      </div>
    </div>
  );
}

/** Official CBSA OTEE Visual Spot-the-Difference Renderer (Reference vs 4 Lettered Pictures A–D) */
function VisualSpotDiffSvg({ spec, title }: { spec: VisualSpotDiffSpec; title?: string }) {
  const cornerCoords = {
    tl: { x: 22, y: 22 },
    tr: { x: 118, y: 22 },
    bl: { x: 22, y: 98 },
    br: { x: 118, y: 98 },
  } as const;
  const altCornerMap = { tl: 'tr', tr: 'br', br: 'bl', bl: 'tl' } as const;

  const renderGraphic = (flaw: VisualSpotDiffSpec['cards'][number]['flaw'], label: string) => {
    const primary = flaw === 'swapped_accent' ? spec.accentColor : spec.primaryColor;
    const accent = flaw === 'swapped_accent' ? spec.primaryColor : spec.accentColor;
    const needle = flaw === 'flipped_needle' ? (spec.needleAngle + 180) % 360 : spec.needleAngle;
    const bars = flaw === 'missing_bar' ? Math.max(1, spec.barCount - 1) : spec.barCount;
    const dotKey = flaw === 'wrong_dot_corner' ? altCornerMap[spec.dotCorner] : spec.dotCorner;
    const dotPt = cornerCoords[dotKey];
    const showInnerRing = flaw !== 'missing_ring';
    const code =
      flaw === 'altered_code'
        ? spec.codeText.slice(0, -1) + (spec.codeText.endsWith('8') ? '0' : '8')
        : spec.codeText;

    return (
      <svg
        viewBox="0 0 140 120"
        className="w-full h-28 sm:h-30 rounded-md bg-white border border-slate-200"
        role="img"
        aria-label={`${label} inspection graphic`}
      >
        <rect x="4" y="4" width="132" height="112" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

        {/* Corner beacon dot */}
        <circle cx={dotPt.x} cy={dotPt.y} r="5.5" fill={accent} />

        {/* Theme Emblem Centerpiece */}
        {spec.theme === 'passport_seal' && (
          <g>
            <circle cx="70" cy="48" r="24" fill="none" stroke={primary} strokeWidth="2.5" />
            {showInnerRing && (
              <circle cx="70" cy="48" r="16" fill="none" stroke={primary} strokeWidth="1.4" strokeDasharray="3 2" />
            )}
            <g transform={`translate(70, 48) rotate(${needle})`}>
              <polygon points="0,-13 4,4 -4,4" fill={accent} />
              <polygon points="0,12 3.5,-2 -3.5,-2" fill={primary} />
            </g>
          </g>
        )}

        {spec.theme === 'cargo_gauge' && (
          <g>
            <path d="M40,62 A30,30 0 0,1 100,62" fill="none" stroke={primary} strokeWidth="3.5" strokeLinecap="round" />
            {showInnerRing && (
              <path d="M48,62 A22,22 0 0,1 92,62" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
            )}
            <g transform={`translate(70, 62) rotate(${needle})`}>
              <line x1="0" y1="0" x2="0" y2="-22" stroke={accent} strokeWidth="3" strokeLinecap="round" />
              <circle cx="0" cy="0" r="4" fill={primary} />
            </g>
          </g>
        )}

        {spec.theme === 'port_signal' && (
          <g>
            <polygon points="70,18 96,46 70,74 44,46" fill="none" stroke={primary} strokeWidth="2.5" />
            {showInnerRing && <rect x="61" y="37" width="18" height="18" fill="none" stroke={accent} strokeWidth="2" />}
            <g transform={`translate(70, 46) rotate(${needle})`}>
              <line x1="-10" y1="0" x2="10" y2="0" stroke={primary} strokeWidth="2.5" />
              <polygon points="12,0 6,-4 6,4" fill={accent} />
            </g>
          </g>
        )}

        {spec.theme === 'border_badge' && (
          <g>
            <path
              d="M70,18 L92,26 V46 C92,59 83,68 70,73 C57,68 48,59 48,46 V26 Z"
              fill="none"
              stroke={primary}
              strokeWidth="2.5"
            />
            {showInnerRing && (
              <path
                d="M70,25 L85,30.5 V45 C85,54 79,61 70,65 C61,61 55,54 55,45 V30.5 Z"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.3"
              />
            )}
            <g transform={`translate(70, 46) rotate(${needle})`}>
              <polygon points="0,-11 3.5,3 -3.5,3" fill={accent} />
              <circle cx="0" cy="3" r="3" fill={primary} />
            </g>
          </g>
        )}

        {spec.theme === 'container_schematic' && (
          <g>
            <rect x="40" y="24" width="60" height="44" rx="4" fill="none" stroke={primary} strokeWidth="2.5" />
            {showInnerRing && <line x1="40" y1="46" x2="100" y2="46" stroke="#94A3B8" strokeWidth="1.5" />}
            <g transform={`translate(70, 46) rotate(${needle})`}>
              <polygon points="0,-12 5,4 -5,4" fill={accent} />
              <rect x="-3" y="4" width="6" height="6" fill={primary} />
            </g>
          </g>
        )}

        {/* Verification Hash Bars (bottom left) */}
        <g>
          {Array.from({ length: bars }).map((_, idx) => (
            <rect
              key={idx}
              x={36 + idx * 14}
              y="84"
              width="9"
              height="6"
              rx="1.5"
              fill={idx % 2 === 0 ? primary : accent}
            />
          ))}
        </g>

        {/* Micro-code stamp */}
        <text
          x="70"
          y="106"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fontFamily="monospace"
          fill="#0F172A"
        >
          {code}
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {title || 'Visual Verification — Spot the Non-Identical Picture'}
        </p>
        <span className="text-[11px] font-mono text-slate-500">Compare bars, dot corner, ring, dial &amp; code</span>
      </div>

      {/* Reference Picture */}
      <div className="max-w-xs mx-auto p-3 rounded-xl bg-slate-100 border-2 border-[#0C192C]/30 text-center space-y-1.5">
        <span className="inline-block px-2 py-0.5 rounded bg-[#0C192C] text-white font-mono text-[10px] font-bold uppercase tracking-wider">
          Reference Picture
        </span>
        {renderGraphic('none', 'Reference')}
      </div>

      {/* 4 Lettered Comparison Cards */}
      <div className="grid grid-cols-2 gap-3">
        {spec.cards.map((card) => (
          <div
            key={card.letter}
            className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5"
          >
            <span className="inline-block font-mono text-xs font-extrabold text-[#0C192C]">
              Picture {card.letter}
            </span>
            {renderGraphic(card.flaw, `Picture ${card.letter}`)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Official CBSA OTEE Analytical Thinking Inbox Communication Priority Card */
function InboxMessageVisual({ msg, title }: { msg: InboxMessageSpec; title?: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      {/* Event Context Banner */}
      <div className="bg-[#0C192C] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300 font-bold block">
            {title || 'CBSA Port Operations — Incoming Communication'}
          </span>
          <p className="text-xs sm:text-sm font-semibold text-white mt-0.5">{msg.eventTitle}</p>
        </div>
        <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-white/10 border border-white/15 text-slate-100">
          Event: {msg.eventDateTime}
        </span>
      </div>

      {/* Message Envelope */}
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 text-xs">
          <div className="space-y-1">
            <p className="text-slate-700">
              <strong className="text-slate-900">From:</strong> {msg.from}
            </p>
            <p className="text-slate-700">
              <strong className="text-slate-900">To:</strong> {msg.to}
            </p>
            <p className="text-slate-700">
              <strong className="text-slate-900">Subject:</strong>{' '}
              <span className="font-semibold text-[#0C192C]">{msg.subject}</span>
            </p>
          </div>
          <div className="text-right space-y-1">
            <span className="inline-block px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold uppercase text-slate-700">
              {msg.channel}
            </span>
            <p className="font-mono text-[11px] font-bold text-[#B4232C]">Received: {msg.sentDateTime}</p>
          </div>
        </div>

        <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">{msg.body}</p>

        {msg.showPriorityGuide !== false && (
          <div className="mt-3 pt-3 border-t border-slate-200 bg-slate-50 -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 px-4 sm:px-5 py-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-2">
              Supervisor Priority Classification Rules (CBSA OTEE Matrix)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-700 leading-snug">
              <div>
                <strong className="text-[#B4232C]">Urgent / Important:</strong> Time-sensitive AND critical to security, effectiveness, or government image.
              </div>
              <div>
                <strong className="text-amber-800">Urgent / Not important:</strong> Address ASAP, but NOT critical to event success.
              </div>
              <div>
                <strong className="text-sky-900">Not urgent / Important:</strong> Not immediately time-sensitive, but critical before the event begins.
              </div>
              <div>
                <strong className="text-slate-600">Not urgent / Not important:</strong> Neither time-sensitive nor critical to event success.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Official Alberta APCAT Observation — Traffic Collision Scene Diagram Matcher (A–D) */
function CollisionDiagramSvg({ spec, title }: { spec: CollisionDiagramSpec; title?: string }) {
  const arrowPos: Record<'N' | 'S' | 'E' | 'W', { x: number; y: number; rot: number; label: string }> = {
    N: { x: 84, y: 112, rot: 0, label: 'NB ↑' },     // Driving North (right lane)
    S: { x: 56, y: 28, rot: 180, label: 'SB ↓' },    // Driving South (right lane)
    E: { x: 26, y: 82, rot: 90, label: 'EB →' },     // Driving East (right lane)
    W: { x: 114, y: 58, rot: 270, label: 'WB ←' },   // Driving West (right lane)
  };
  const impactPts: Record<string, { x: number; y: number }> = {
    NW: { x: 56, y: 58 },
    NE: { x: 84, y: 58 },
    SW: { x: 56, y: 82 },
    SE: { x: 84, y: 82 },
    CENTER: { x: 70, y: 70 },
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {title || 'APCAT Observation — Traffic Collision Diagrams'}
        </p>
        <span className="text-[11px] font-mono text-slate-500">
          V1 = Navy · V2 = Crimson · ✕ = Impact · N ↑
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {spec.options.map((opt) => {
          const p1 = arrowPos[opt.v1Dir];
          const p2 = arrowPos[opt.v2Dir];
          const imp = impactPts[opt.impactCorner] ?? impactPts.CENTER;
          return (
            <div
              key={opt.letter}
              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5"
            >
              <span className="inline-block font-mono text-xs font-extrabold text-[#0C192C]">
                Diagram {opt.letter}
              </span>
              <svg
                viewBox="0 0 140 140"
                className="w-full h-32 rounded-md bg-slate-100 border border-slate-200"
                role="img"
                aria-label={`Diagram ${opt.letter}: Vehicle 1 heading ${opt.v1Dir}, Vehicle 2 heading ${opt.v2Dir}, impact at ${opt.impactCorner}`}
              >
                {/* Roads */}
                <rect x="44" y="0" width="52" height="140" fill="#334155" />
                <rect x="0" y="44" width="140" height="52" fill="#334155" />
                {/* Center dashes */}
                <line x1="70" y1="2" x2="70" y2="42" stroke="#F8FAFC" strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="70" y1="98" x2="70" y2="138" stroke="#F8FAFC" strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="2" y1="70" x2="42" y2="70" stroke="#F8FAFC" strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="98" y1="70" x2="138" y2="70" stroke="#F8FAFC" strokeWidth="1.2" strokeDasharray="4 4" />

                {/* Road Labels */}
                <text x="122" y="16" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0F172A">N ↑</text>
                <text x="22" y="132" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#475569">
                  {spec.ewRoad.slice(0, 12)}
                </text>
                <text x="118" y="132" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#475569">
                  {spec.nsRoad.slice(0, 12)}
                </text>

                {/* Vehicle 1 (Navy) */}
                <g transform={`translate(${p1.x}, ${p1.y}) rotate(${p1.rot})`}>
                  <rect x="-7" y="-12" width="14" height="24" rx="3" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.2" />
                  <polygon points="0,-17 -4.5,-10 4.5,-10" fill="#93C5FD" />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="800"
                    fill="#FFFFFF"
                    transform={`rotate(${-p1.rot}, 0, 1)`}
                  >
                    1
                  </text>
                </g>

                {/* Vehicle 2 (Crimson) */}
                <g transform={`translate(${p2.x}, ${p2.y}) rotate(${p2.rot})`}>
                  <rect x="-7" y="-12" width="14" height="24" rx="3" fill="#B4232C" stroke="#FFFFFF" strokeWidth="1.2" />
                  <polygon points="0,-17 -4.5,-10 4.5,-10" fill="#FCA5A5" />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="800"
                    fill="#FFFFFF"
                    transform={`rotate(${-p2.rot}, 0, 1)`}
                  >
                    2
                  </text>
                </g>

                {/* Impact starburst */}
                <circle cx={imp.x} cy={imp.y} r="7.5" fill="#FACC15" stroke="#991B1B" strokeWidth="1.5" />
                <text x={imp.x} y={imp.y + 3} textAnchor="middle" fontSize="9" fontWeight="900" fill="#7F1D1D">✕</text>
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Simple Operational Bar Chart SVG (Section 3 & Section 7 Data Interpretation) */
function DataChartSvg({ spec, title }: { spec: DataChartSpec; title?: string }) {
  const maxVal = Math.max(...spec.bars.map((b) => b.value), 10);
  const niceMax = Math.ceil(maxVal / 10) * 10;
  const chartW = 460;
  const chartH = 220;
  const padL = 52;
  const padR = 20;
  const padT = 24;
  const padB = 42;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const barGap = 16;
  const barW = Math.min(54, (plotW - barGap * (spec.bars.length + 1)) / Math.max(1, spec.bars.length));
  const palette = ['#0C192C', '#1D4ED8', '#0F766E', '#B4232C', '#B45309', '#4338CA'];
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceMax * f));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {title || 'Operational Data Chart'}
        </p>
        {spec.subtitle && <span className="text-[11px] font-mono text-slate-500">{spec.subtitle}</span>}
      </div>
      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="w-full h-auto rounded-lg bg-slate-50 border border-slate-200"
        role="img"
        aria-label={`${title || 'Bar chart'}: ${spec.bars.map((b) => `${b.label} ${b.value}${spec.unit ?? ''}`).join(', ')}`}
      >
        {/* Horizontal gridlines & Y ticks */}
        {ticks.map((val) => {
          const y = padT + plotH - (val / niceMax) * plotH;
          return (
            <g key={val}>
              <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#CBD5E1" strokeWidth="1" strokeDasharray={val === 0 ? undefined : '4 3'} />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fontWeight="600" fill="#475569">
                {val}
              </text>
            </g>
          );
        })}
        {/* Y-axis label */}
        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill="#334155"
          transform={`rotate(-90, 14, ${padT + plotH / 2})`}
        >
          {spec.yAxisLabel}
        </text>
        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#334155" strokeWidth="1.5" />
        <line x1={padL} y1={padT + plotH} x2={chartW - padR} y2={padT + plotH} stroke="#334155" strokeWidth="1.5" />

        {/* Bars */}
        {spec.bars.map((bar, idx) => {
          const slotW = plotW / spec.bars.length;
          const x = padL + idx * slotW + (slotW - barW) / 2;
          const h = (bar.value / niceMax) * plotH;
          const y = padT + plotH - h;
          const fill = bar.color || palette[idx % palette.length];
          return (
            <g key={bar.label}>
              <rect x={x} y={y} width={barW} height={h} rx="4" fill={fill} />
              <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0F172A">
                {bar.value}
                {spec.unit || ''}
              </text>
              <text x={x + barW / 2} y={padT + plotH + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Alphanumeric Coordinate Grid Map SVG (A1–E5 Spatial & Map Reading) */
function CoordGridSvg({ spec, title }: { spec: CoordGridSpec; title?: string }) {
  const cell = 64;
  const padL = 36;
  const padT = 34;
  const w = padL + spec.cols.length * cell + 58;
  const h = padT + spec.rows.length * cell + 16;
  const toneStyles: Record<string, { bg: string; stroke: string; text: string }> = {
    navy: { bg: '#0C192C', stroke: '#0C192C', text: '#FFFFFF' },
    red: { bg: '#FEE2E2', stroke: '#B91C1C', text: '#991B1B' },
    green: { bg: '#DCFCE7', stroke: '#15803D', text: '#166534' },
    amber: { bg: '#FEF3C7', stroke: '#B45309', text: '#92400E' },
    blue: { bg: '#DBEAFE', stroke: '#1D4ED8', text: '#1E3A8A' },
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {title || 'Sector Coordinate Grid Map (A1–E5)'}
        </p>
        <span className="text-[11px] font-mono text-slate-500">1 Square = 1 City Block · N ↑</span>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full max-w-lg mx-auto h-auto rounded-lg bg-slate-50 border border-slate-200"
        role="img"
        aria-label={`${title || 'Coordinate grid'}: ${spec.markers.map((m) => `${m.label} at ${spec.cols[m.col]}${spec.rows[m.row]}`).join(', ')}`}
      >
        {/* Column Headers A-E */}
        {spec.cols.map((col, ci) => (
          <text key={col} x={padL + ci * cell + cell / 2} y={22} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0C192C">
            {col}
          </text>
        ))}
        {/* Row Headers 1-5 */}
        {spec.rows.map((row, ri) => (
          <text key={row} x={18} y={padT + ri * cell + cell / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0C192C">
            {row}
          </text>
        ))}

        {/* Grid cells */}
        {spec.rows.map((row, ri) =>
          spec.cols.map((col, ci) => (
            <g key={`${col}${row}`}>
              <rect
                x={padL + ci * cell}
                y={padT + ri * cell}
                width={cell}
                height={cell}
                fill={(ri + ci) % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}
                stroke="#94A3B8"
                strokeWidth="1"
              />
              <text
                x={padL + ci * cell + 5}
                y={padT + ri * cell + 12}
                fontSize="8.5"
                fontFamily="monospace"
                fill="#94A3B8"
              >
                {col}
                {row}
              </text>
            </g>
          ))
        )}

        {/* Start Cell Marker */}
        {spec.startCell && (
          <g transform={`translate(${padL + spec.startCell.col * cell + cell / 2}, ${padT + spec.startCell.row * cell + cell / 2 + 4})`}>
            <circle r="15" fill="#B4232C" stroke="#FFFFFF" strokeWidth="2" />
            <text y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF">
              {spec.startCell.label || 'START'}
            </text>
          </g>
        )}

        {/* Landmark Markers */}
        {spec.markers.map((m) => {
          const st = toneStyles[m.tone] || toneStyles.blue;
          const x = padL + m.col * cell + 5;
          const y = padT + m.row * cell + 18;
          return (
            <g key={`${m.col}-${m.row}-${m.label}`}>
              <rect x={x} y={y} width={cell - 10} height={36} rx="6" fill={st.bg} stroke={st.stroke} strokeWidth="1.5" />
              <text x={x + (cell - 10) / 2} y={y + 21} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={st.text}>
                {m.label}
              </text>
            </g>
          );
        })}

        {/* Compass Rose */}
        <g transform={`translate(${w - 28}, ${padT + 30})`}>
          <circle r="19" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <polygon points="0,-13 4,-2 -4,-2" fill="#B4232C" />
          <polygon points="0,13 4,2 -4,2" fill="#64748B" />
          <text y="-22" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0C192C">N</text>
          <text y="29" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">S</text>
          <text x="24" y="3" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">E</text>
          <text x="-24" y="3" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">W</text>
        </g>
      </svg>
    </div>
  );
}

/** Interactive Question Visual Renderer (Maps, Charts, Grids, CBSA Cargo Tables, Spot-the-Diff, Inbox Cards, Collision Diagrams, Spatial Nets) */
export function QuestionVisualRenderer({ visual }: { visual: QuestionVisualData }) {
  const [checkedRows, setCheckedRows] = useState<Record<number, boolean>>({});

  if (visual.kind === 'data_chart' && visual.dataChart) {
    return <DataChartSvg spec={visual.dataChart} title={visual.title} />;
  }

  if (visual.kind === 'coord_grid' && visual.coordGrid) {
    return <CoordGridSvg spec={visual.coordGrid} title={visual.title} />;
  }

  if (visual.kind === 'collision_diagram' && visual.collisionDiagram) {
    return <CollisionDiagramSvg spec={visual.collisionDiagram} title={visual.title} />;
  }

  if (visual.kind === 'visual_spot_diff' && visual.spotDiff) {
    return <VisualSpotDiffSvg spec={visual.spotDiff} title={visual.title} />;
  }

  if (visual.kind === 'inbox_message' && visual.inboxMessage) {
    return <InboxMessageVisual msg={visual.inboxMessage} title={visual.title} />;
  }

  if (visual.kind === 'street_map') {
    return <OntarioStreetMapSvg title={visual.title} streetGrid={visual.streetGrid} />;
  }

  if (visual.kind === 'spatial_rotation') {
    return (
      <SpatialVisualSvg
        spatialKey={visual.spatialKey}
        title={visual.title}
        cubeNet={visual.cubeNet}
        rotation2d={visual.rotation2d}
      />
    );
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
