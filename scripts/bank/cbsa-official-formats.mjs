// Authentic CBSA OTEE Official Format Question Generators (Aligned to cbsa-asfc.gc.ca 2026-09-09 Spec)
// Covers:
//  1) Reasoning Skills: 6-Code Identity Discrepancy Lists (1/I, 0/O traps), Visual Spot-the-Difference SVGs, Number Sequences, Manifest Logic
//  2) Analytical Thinking: 4-Quadrant Eisenhower Matrix Email/Voicemail Inbox Triage + Date-Shift Pairs + Port Analysis
//  3) Client Service Orientation: 5-Option MOST Effective & LEAST Effective Inter-Unit & Traveller SJTs
//  4) Writing Skills: Scrambled Sentence Unscrambling + Positional Letter Codes, 5-Word Synonym Pairs, Plain-Language Editing
import {
  generateBarChartQuestions,
  generateClassificationOddOneOut,
  generateCulturalDiversityQuestions,
  generateMustBeFalseQuestions,
  generateNumberLetterPatterns,
  generatePureLetterPatterns,
} from './general-blueprint-fill.mjs';
import { generateGrammarEditingQuestions } from './lexicon-and-grammar.mjs';
import { generateCbsaAnalyticalAndClientQuestions } from './scenarios-sjt.mjs';
import { generateCrispClientService125, generateUserReasoning100 } from './user-reasoning-100.mjs';
import { buildShuffledMcq, shuffle } from './utils.mjs';

function buildShuffled5Mcq(entries, rng) {
  const shuffled = shuffle(entries, rng);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const options = [];
  const rationales = {};
  let correctAnswer = 'A';
  shuffled.forEach((entry, idx) => {
    const id = letters[idx];
    options.push({ id, label: entry.label });
    rationales[id] = entry.rationale;
    if (entry.isCorrect) correctAnswer = id;
  });
  return { options, correctAnswer, distractorRationales: rationales };
}

/**
 * 1A. Official CBSA Q1 Format: 6-Code Identity Discrepancy Lists (with 1/I, 0/O, 8/0, digit swaps)
 */
function generateIdentityCodeLists(count, startOrder, rng, tracker) {
  const results = [];
  const prefixes = ['JH', 'KG', 'BX', 'OP', 'RL', 'VN', 'CA', 'TR', 'MT', 'WK', 'PF', 'ND', 'SL', 'HQ', 'DV', 'CR'];

  for (let i = 0; i < count; i++) {
    const mismatchTarget = (i % 5) + 1; // 1..5 discrepancies across 6 rows
    const mismatchRows = new Set(shuffle([0, 1, 2, 3, 4, 5], rng).slice(0, mismatchTarget));
    const rows = [];
    const details = [];

    for (let r = 0; r < 6; r++) {
      const pfx = prefixes[(i * 3 + r * 5) % prefixes.length];
      // Build 6-digit body containing at least one 0, 1, or 8 for authentic visual traps
      const d1 = String((i + r * 3) % 9 + 1);
      const d2 = r % 2 === 0 ? '0' : '8';
      const d3 = String((i * 7 + r * 2) % 10);
      const d4 = r % 3 === 0 ? '1' : String((i + r + 4) % 10);
      const d5 = String((i * 5 + r * 7) % 10);
      const d6 = String((i * 3 + r + 2) % 10);
      const code1 = `${pfx}${d1}${d2}${d3}${d4}${d5}${d6}`;
      let code2 = code1;

      if (mismatchRows.has(r)) {
        const trapType = (i + r) % 4;
        if (trapType === 0 && code1.includes('1')) {
          // Classic official CBSA trap: digit 1 -> capital letter I!
          const idx = code1.indexOf('1');
          code2 = code1.slice(0, idx) + 'I' + code1.slice(idx + 1);
          details.push(`Row ${r + 1}: ${code1} vs ${code2} (digit 1 swapped to letter I)`);
        } else if (trapType === 1 && code1.includes('0')) {
          // Digit 0 -> capital O or 8
          const idx = code1.indexOf('0');
          const rep = r % 2 === 0 ? 'O' : '8';
          code2 = code1.slice(0, idx) + rep + code1.slice(idx + 1);
          details.push(`Row ${r + 1}: ${code1} vs ${code2} (digit 0 changed to ${rep})`);
        } else if (trapType === 2 && code1.includes('8')) {
          const idx = code1.indexOf('8');
          code2 = code1.slice(0, idx) + '0' + code1.slice(idx + 1);
          details.push(`Row ${r + 1}: ${code1} vs ${code2} (digit 8 changed to 0)`);
        } else {
          // Digit alteration at position 5
          const origCh = code1[5];
          const altCh = String((Number(origCh) + 3) % 10);
          code2 = code1.slice(0, 5) + altCh + code1.slice(6);
          details.push(`Row ${r + 1}: ${code1} vs ${code2} (digit ${origCh} changed to ${altCh})`);
        }
      }
      rows.push([String(r + 1), code1, code2]);
    }

    const prompt = `Review List 1 and List 2 (starting with code ${rows[0][1]}) and identify how many discrepancies exist between the two lists of 6 identity codes (watch closely for 1 vs I, 0 vs O, 8 vs 0, or digit swaps):`;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffled5Mcq(
      [1, 2, 3, 4, 5].map((n) => ({
        label: String(n),
        rationale:
          n === mismatchTarget
            ? `Correct — exactly ${mismatchTarget} discrepanc${mismatchTarget === 1 ? 'y' : 'ies'}: ${details.join('; ')}.`
            : n < mismatchTarget
              ? `Missed subtle character swap(s) — actual discrepancies (${mismatchTarget}): ${details.join('; ')}.`
              : `Over-counted — only ${mismatchTarget} row(s) actually differ (${details.join('; ')}).`,
        isCorrect: n === mismatchTarget,
      })),
      rng
    );

    results.push({
      id: `q_cbsa_id_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_reasoning',
      questionType: 'mcq',
      competencyTag: 'Reasoning Skills',
      subSkillTag: 'Identity Code List Discrepancies',
      prompt,
      visualData: {
        kind: 'manifest_table',
        title: `CBSA Identity Code Comparison — Set #${101 + i}`,
        headers: ['#', 'List 1', 'List 2'],
        rows,
      },
      options,
      correctAnswer,
      explanation: `Comparing List 1 against List 2 character-by-character identifies **${mismatchTarget}** discrepanc${mismatchTarget === 1 ? 'y' : 'ies'}: ${details.join('; ')}.`,
      distractorRationales,
      difficulty: mismatchTarget >= 4 ? 3 : 2,
      targetSeconds: 55,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 1B. Official CBSA Q2 Format: Visual Spot-the-Difference SVG (Which of A, B, C, D is NOT identical to Reference?)
 */
function generateSpotTheDifferenceSvgs(count, startOrder, rng, tracker) {
  const results = [];
  const themes = ['passport_seal', 'cargo_gauge', 'port_signal', 'border_badge', 'container_schematic'];
  const palettes = [
    ['#0C192C', '#B4232C'],
    ['#1E3A8A', '#D97706'],
    ['#0F766E', '#B91C1C'],
    ['#334155', '#2563EB'],
    ['#1E293B', '#059669'],
  ];
  const flaws = [
    ['missing_bar', 'one verification bar is missing along the bottom row'],
    ['flipped_needle', 'the central pointer/needle is rotated 180° in the opposite direction'],
    ['wrong_dot_corner', 'the coloured corner beacon dot is shifted to a different corner'],
    ['swapped_accent', 'the primary and accent colours are inverted'],
    ['missing_ring', 'the inner ring/divider detail is missing from the centre emblem'],
    ['altered_code', 'the final character of the micro-code stamp at the bottom differs'],
  ];
  const corners = ['tl', 'tr', 'bl', 'br'];
  const angles = [0, 45, 90, 135, 225, 315];
  const letters = ['A', 'B', 'C', 'D'];

  for (let i = 0; i < count; i++) {
    const theme = themes[i % themes.length];
    const [primaryColor, accentColor] = palettes[i % palettes.length];
    const [flawKey, flawDesc] = flaws[i % flaws.length];
    const dotCorner = corners[i % corners.length];
    const needleAngle = angles[i % angles.length];
    const barCount = 3 + (i % 3); // 3, 4, or 5 bars
    const codeText = `CA-${20 + (i % 79)}${String.fromCharCode(65 + (i % 20))}${i % 2 === 0 ? '8' : '4'}`;

    const flawedIdx = Math.floor(rng() * 4);
    const flawedLetter = letters[flawedIdx];
    const cards = letters.map((letter, idx) => ({
      letter,
      flaw: idx === flawedIdx ? flawKey : 'none',
    }));

    const themeLabels = {
      passport_seal: 'passport inspection seal',
      cargo_gauge: 'cargo pressure gauge',
      port_signal: 'port clearance signal',
      border_badge: 'border verification shield',
      container_schematic: 'container inspection badge',
    };
    const prompt = `Compare the Reference ${themeLabels[theme]} (${codeText}) with Pictures A, B, C, and D. Which lettered picture is **NOT** identical to the reference picture?`;
    if (!tracker.add(prompt)) continue;

    const options = letters.map((l) => ({ id: l, label: `Picture ${l}` }));
    const rationales = {};
    for (const l of letters) {
      rationales[l] =
        l === flawedLetter
          ? `Correct — Picture ${flawedLetter} is the sole non-identical graphic: ${flawDesc}.`
          : `Incorrect — Picture ${l} is 100% identical to the Reference Picture. Look closely at Picture ${flawedLetter} (${flawDesc}).`;
    }

    results.push({
      id: `q_cbsa_vis_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_reasoning',
      questionType: 'mcq',
      competencyTag: 'Reasoning Skills',
      subSkillTag: 'Visual Spot-the-Difference',
      prompt,
      visualData: {
        kind: 'visual_spot_diff',
        title: `Visual Inspection — Exhibit #${201 + i}`,
        spotDiff: {
          theme,
          primaryColor,
          accentColor,
          codeText,
          needleAngle,
          barCount,
          dotCorner,
          cards,
        },
      },
      options,
      correctAnswer: flawedLetter,
      explanation: `**Picture ${flawedLetter}** is not identical to the Reference Picture because ${flawDesc}.`,
      distractorRationales: rationales,
      difficulty: flawKey === 'altered_code' || flawKey === 'missing_ring' ? 3 : 2,
      targetSeconds: 45,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 1C. Official CBSA Q3 Format: Numerical Sequences (e.g., 3, 9, 4, 16, 5, 25, 6 -> 36) with 5 options A-E!
 */
function generateNumberSequences(count, startOrder, rng, tracker) {
  const results = [];
  const patterns = [
    // 1. Paired n, n^2 (Official CBSA Q3 classic!)
    (k) => {
      const start = 2 + (k % 7);
      const seq = [start, start * start, start + 1, (start + 1) ** 2, start + 2, (start + 2) ** 2, start + 3];
      const ans = (start + 3) ** 2;
      const rule = `Paired pattern (n, n²): each odd-position number is followed by its square. Next is ${start + 3}² = ${ans}.`;
      return { seq, ans, rule, wrongs: [ans - 4, ans - 2, ans + 4, ans + 6] };
    },
    // 2. Growing differences (+d, +(d+1), +(d+2), ...)
    (k) => {
      let cur = 4 + (k % 15);
      let step = 2 + (k % 5);
      const seq = [cur];
      for (let t = 0; t < 5; t++) {
        cur += step + t;
        seq.push(cur);
      }
      const ans = cur + step + 5;
      const rule = `Differences grow by +1 each step (+${step}, +${step + 1}, +${step + 2}, +${step + 3}, +${step + 4}, +${step + 5}). ${cur} + ${step + 5} = ${ans}.`;
      return { seq, ans, rule, wrongs: [ans - 2, ans - 1, ans + 2, ans + 5] };
    },
    // 3. Interleaved dual arithmetic streams
    (k) => {
      const a0 = 10 + (k % 12);
      const da = 3 + (k % 4);
      const b0 = 40 - (k % 8);
      const db = -(2 + (k % 3));
      const seq = [a0, b0, a0 + da, b0 + db, a0 + 2 * da, b0 + 2 * db, a0 + 3 * da];
      const ans = b0 + 3 * db;
      const rule = `Two alternating streams: odd positions add +${da}, even positions change by ${db}. Next even term = ${b0 + 2 * db} ${db} = ${ans}.`;
      return { seq, ans, rule, wrongs: [ans - 2, ans + 2, a0 + 4 * da, ans + 4] };
    },
    // 4. Multiply by 2 then add constant c
    (k) => {
      let cur = 2 + (k % 5);
      const c = 1 + (k % 4);
      const seq = [cur];
      for (let t = 0; t < 4; t++) {
        cur = cur * 2 + c;
        seq.push(cur);
      }
      const ans = cur * 2 + c;
      const rule = `Each term equals (previous × 2) + ${c}. Next = (${cur} × 2) + ${c} = ${ans}.`;
      return { seq, ans, rule, wrongs: [cur * 2, ans - 2, ans + c, ans + 4] };
    },
    // 5. Alternating +a, ×2
    (k) => {
      let cur = 3 + (k % 6);
      const add = 2 + (k % 5);
      const seq = [cur];
      for (let t = 0; t < 5; t++) {
        cur = t % 2 === 0 ? cur + add : cur * 2;
        seq.push(cur);
      }
      // Next is t=5 (odd -> ×2)
      const ans = cur * 2;
      const rule = `Alternates +${add} then ×2. Last step was +${add}, so next is ${cur} × 2 = ${ans}.`;
      return { seq, ans, rule, wrongs: [cur + add, ans - 4, ans + 2, ans + add] };
    },
    // 6. Paired n, n*(n+1)
    (k) => {
      const s = 2 + (k % 6);
      const seq = [s, s * (s + 1), s + 1, (s + 1) * (s + 2), s + 2, (s + 2) * (s + 3), s + 3];
      const ans = (s + 3) * (s + 4);
      const rule = `Paired pattern n → n × (n + 1). Next is ${s + 3} × ${s + 4} = ${ans}.`;
      return { seq, ans, rule, wrongs: [(s + 3) ** 2, ans - 3, ans + 4, ans + 7] };
    },
  ];

  let iter = 0;
  while (results.length < count && iter < count * 8) {
    const step = Math.floor(iter / patterns.length);
    const p = patterns[iter % patterns.length](step);
    iter++;
    // Ensure all 5 numeric choices are strictly distinct
    const uniqueWrongs = [...new Set(p.wrongs.filter((w) => w !== p.ans && w > 0))];
    let pad = 3;
    while (uniqueWrongs.length < 4) {
      const cand = p.ans + pad;
      if (cand !== p.ans && !uniqueWrongs.includes(cand)) uniqueWrongs.push(cand);
      pad += 3;
    }
    const prompt = `Choose the next number in the following sequence:\n\n**${p.seq.join(', ')}, ?**`;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffled5Mcq(
      [
        { label: String(p.ans), rationale: `Correct — ${p.rule}`, isCorrect: true },
        ...uniqueWrongs.slice(0, 4).map((w) => ({
          label: String(w),
          rationale: `Incorrect — does not follow the rule (${p.rule}).`,
          isCorrect: false,
        })),
      ],
      rng
    );

    results.push({
      id: `q_cbsa_nseq_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_reasoning',
      questionType: 'mcq',
      competencyTag: 'Reasoning Skills',
      subSkillTag: 'Numerical Sequences',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: p.rule,
      distractorRationales,
      difficulty: (results.length % 3) + 1,
      targetSeconds: 45,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 2. Official CBSA Q4–Q7 Format: 4-Quadrant Eisenhower Matrix Inbox Prioritization (160 Qs, including Date-Shift Pairs!)
 */
function generateInboxPriorityQuestions(count, startOrder, rng, tracker) {
  const results = [];
  const events = [
    ['Prime Minister Border Safety Press Conference', 'November 7 at 13:00', 'November 5', 'November 7'],
    ['Federal Public Safety Minister Port Inspection', 'March 14 at 10:00', 'March 12', 'March 14'],
    ['Cross-Border Joint Hazmat Emergency Readiness Drill', 'May 22 at 14:00', 'May 20', 'May 22'],
    ['G7 International Customs Delegation Terminal Tour', 'June 18 at 11:00', 'June 16', 'June 18'],
    ['National Biometric Primary Kiosk Live Cutover', 'September 9 at 09:00', 'September 7', 'September 9'],
    ['Ambassador Bridge Emergency Commercial Lane Re-Opening', 'October 15 at 15:00', 'October 13', 'October 15'],
    ['Auditor General Border Integrity Compliance Audit', 'April 28 at 10:30', 'April 26', 'April 28'],
    ['Arctic Maritime Port Security Joint Briefing', 'August 12 at 13:30', 'August 10', 'August 12'],
  ];

  // Rich message templates classified cleanly into the 4 exact official CBSA OTEE quadrants:
  // UI = Urgent / Important | UN = Urgent / Not important | NI = Not urgent / Important | NN = Not urgent / Not important
  const templates = [
    // Urgent / Important (Critical security/infrastructure/power/VIP arrival issue requiring immediate resolution)
    {
      quad: 'UI',
      daySlot: 'early',
      channel: 'Telephone Call',
      from: 'Lead Electrical Engineer, Public Services & Procurement Canada',
      subject: 'Urgent Blueprint Needed — Electrical Load for Security Scanners',
      body: 'We need the verified electrical blueprint of the main briefing hall right away to confirm whether the circuits can safely power both the security screening arch and broadcast feeds without tripping breakers.',
      why: 'Electrical capacity for security scanners and event systems is BOTH critical to event security/effectiveness AND immediately time-sensitive for technical setup → Urgent / Important.',
    },
    {
      quad: 'UI',
      daySlot: 'same',
      channel: 'Telephone Call',
      from: 'RCMP Protective Policing Liaison',
      subject: 'Perimeter Fence Gate #3 Latch Failure Reported',
      body: 'During our final motorcade sweep three hours before arrival, our advance team found Gate #3 on the restricted apron will not lock properly. Maintenance and armed sentry coverage must be dispatched right now.',
      why: 'An unsecured perimeter gate hours before a VIP arrival directly threatens physical security and demands immediate action → Urgent / Important.',
    },
    {
      quad: 'UI',
      daySlot: 'same',
      channel: 'Email',
      from: 'Port Operations Duty Superintendent',
      subject: 'Primary Inspection Lane Outage Affecting Delegation Escort Route',
      body: 'An overturned commercial flatbed is currently blocking Access Ramp B, which is the exact escort route scheduled for the official convoy in 90 minutes. Immediate detour coordination is required.',
      why: 'Blocking the primary escort route 90 minutes before arrival is both critical to operational security/success and immediately time-sensitive → Urgent / Important.',
    },
    {
      quad: 'UI',
      daySlot: 'early',
      channel: 'Email',
      from: 'CBSA IT Security Operations Centre',
      subject: 'Critical Credential Scanner Patch Must Run Before Tomorrow’s Accreditation',
      body: 'Our verification server detected an expiring certificate that will lock out all VIP and media accreditation badges at midnight tonight unless your site coordinator confirms the maintenance window today.',
      why: 'Accreditation system failure tonight would halt security clearance for every guest and journalist—both immediately time-sensitive and critical → Urgent / Important.',
    },
    {
      quad: 'UI',
      daySlot: 'same',
      channel: 'Voicemail',
      from: 'Regional Fire Marshal',
      subject: 'Emergency Exit Obstruction Identified During Final Walkthrough',
      body: 'Camera risers installed this morning are partially blocking the east fire exit of the briefing room. We cannot grant occupancy clearance until the risers are relocated within the next hour.',
      why: 'Occupancy clearance and life-safety compliance with a 1-hour deadline are strictly critical and time-sensitive → Urgent / Important.',
    },

    // Not urgent / Important (Critical to event success/image/security, received 2 days in advance!)
    {
      quad: 'NI',
      daySlot: 'early',
      channel: 'Email',
      from: 'Senior Correspondent, National News Canada',
      subject: 'Specific Building Address Missing from Media Advisory',
      body: 'Could you confirm the exact building entrance and media accreditation desk address for the press conference? The initial press release only listed the highway crossing name.',
      why: 'Confirming the exact venue address for national media is critical to the event’s public image and success, but receiving it two days early gives a reasonable window → Not urgent / Important.',
    },
    {
      quad: 'NI',
      daySlot: 'early',
      channel: 'Email',
      from: 'Official Languages Services Coordinator',
      subject: 'Bilingual Podium Signage & Simultaneous Translation Check',
      body: 'Please verify before event morning that both English and French backdrop banners and simultaneous-interpretation headsets are positioned accurately for national broadcast.',
      why: 'Official Languages compliance is critical to government image and legal obligations, yet two days ahead it is scheduled rather than an immediate emergency → Not urgent / Important.',
    },
    {
      quad: 'NI',
      daySlot: 'early',
      channel: 'Email',
      from: 'Regional Accessibility Advisor',
      subject: 'Barrier-Free Ramp Verification for Guest Seating Area',
      body: 'Two invited community delegates use power wheelchairs. Please confirm prior to the event that the accessible entrance ramp and front-row sightlines are unobstructed.',
      why: 'Ensuring accessible participation is critical to fairness and event success, and with two days remaining it must be planned before arrival → Not urgent / Important.',
    },
    {
      quad: 'NI',
      daySlot: 'early',
      channel: 'Email',
      from: 'Provincial Highway Traffic Management Centre',
      subject: 'Backup Weather Contingency Plan for Commercial Queue',
      body: 'Environment Canada notes a chance of heavy snow later this week. Please review our draft commercial-truck staging plan before the event date so primary lanes remain clear.',
      why: 'Weather contingency traffic planning is critical to border continuity during the event, though two days out it is important rather than immediately urgent → Not urgent / Important.',
    },
    {
      quad: 'NI',
      daySlot: 'early',
      channel: 'Email',
      from: 'Communications Branch, Ottawa HQ',
      subject: 'Final Fact-Sheet Verification on Annual Port Seizure Totals',
      body: 'Before the spokesperson steps up to the podium in two days, please cross-check the regional seizure statistics in Paragraph 3 against your local verified ledger.',
      why: 'Preventing inaccurate public statistics protects government credibility (Important), while a two-day lead time means it is Not immediately urgent → Not urgent / Important.',
    },

    // Urgent / Not important (Same-day time-sensitive request that does NOT impact core security/event success!)
    {
      quad: 'UN',
      daySlot: 'same',
      channel: 'Email',
      from: 'Junior Reporter, Local Community Blog',
      subject: 'Quick Question on Closest Coffee Shop to Visitor Parking',
      body: 'I am heading to the border crossing right now for this afternoon’s event—could you reply ASAP on whether there is a coffee shop open inside the visitor parking lot?',
      why: 'Because the reporter is en route right now it is time-sensitive, yet coffee-shop directions are NOT critical to event security or success → Urgent / Not important.',
    },
    {
      quad: 'UN',
      daySlot: 'same',
      channel: 'Telephone Call',
      from: 'Local Catering Delivery Driver',
      subject: 'At Front Gate Now — Asking Where to Park for Pastry Drop-Off',
      body: 'I am sitting outside the visitor parking loop right now with extra muffins for the staff lounge and need to know which visitor stall to pull into immediately.',
      why: 'A delivery driver waiting at the gate right now requires a prompt answer (Urgent), but extra staff-lounge pastries are not critical to the official event → Urgent / Not important.',
    },
    {
      quad: 'UN',
      daySlot: 'same',
      channel: 'Voicemail',
      from: 'Administrative Assistant, Visiting Office',
      subject: 'Heading Over Shortly — Confirming Colour of Tablecloths',
      body: 'Our photographer leaves in 20 minutes and asked me to check right away whether the side registration tables have navy or dark-grey tablecloths.',
      why: 'A 20-minute departure window creates immediate time pressure (Urgent), yet tablecloth shade does not affect event security, effectiveness, or government image → Urgent / Not important.',
    },
    {
      quad: 'UN',
      daySlot: 'same',
      channel: 'Email',
      from: 'Local News Freelancer (Sent 3 Hours Before Event)',
      subject: 'Need Building Entrance Clarification Before Leaving Office',
      body: 'I am leaving for the crossing shortly and noticed I never jotted down which door the general public parking shuttle uses—can you send a quick reply soon?',
      why: 'Sent just hours before start time makes it time-sensitive (Urgent), while a single freelancer’s shuttle-door query is not critical to the overall mission → Urgent / Not important.',
    },
    {
      quad: 'UN',
      daySlot: 'same',
      channel: 'Telephone Call',
      from: 'Visiting Staff Aide',
      subject: 'Checking Wi-Fi Password for Personal Tablet Before Noon',
      body: 'I arrive in 30 minutes and want to check personal emails on my tablet before the briefing starts—could someone text me the guest Wi-Fi password right away?',
      why: 'Time-sensitive due to the 30-minute arrival window (Urgent), yet guest Wi-Fi for personal email is not critical to event success → Urgent / Not important.',
    },

    // Not urgent / Not important (Neither time-sensitive NOR critical to event success!)
    {
      quad: 'NN',
      daySlot: 'early',
      channel: 'Voicemail',
      from: 'Office Aide, Visiting Delegation',
      subject: 'Availability of Branded Notepaper & Blue Pens in Press Room',
      body: 'Just calling two days ahead to ask whether there will be complimentary notepaper pads and blue ballpoint pens placed on each chair in the press seating area.',
      why: 'Complimentary pens and notepaper asked about two days in advance are neither time-sensitive nor critical to event security or success → Not urgent / Not important.',
    },
    {
      quad: 'NN',
      daySlot: 'early',
      channel: 'Email',
      from: 'Regional Newsletter Editor',
      subject: 'Idea for Next Month’s Internal Staff Bulletin Photo',
      body: 'Whenever you have a free afternoon next week after the event wraps up, feel free to send over a casual photo of your break-room bulletin board for our quarterly newsletter.',
      why: 'A casual photo for next month’s internal newsletter has zero urgency and zero impact on the upcoming official event → Not urgent / Not important.',
    },
    {
      quad: 'NN',
      daySlot: 'early',
      channel: 'Email',
      from: 'Office Supply Vendor Representative',
      subject: 'Seasonal Catalogue of Ergonomic Desk Calendars',
      body: 'Attached is our spring catalogue featuring discounted wall calendars and novelty mugs for next fiscal year if your administrative team wishes to browse.',
      why: 'Promotional office-supply catalogues are completely non-urgent and irrelevant to event execution → Not urgent / Not important.',
    },
    {
      quad: 'NN',
      daySlot: 'early',
      channel: 'Voicemail',
      from: 'Local Community Club Volunteer',
      subject: 'Asking Whether Potted Ferns Would Look Nice by Lobby Window',
      body: 'We have two extra potted ferns at the community hall and wondered if you’d like to borrow them next week or sometime next month to brighten up the lobby corner.',
      why: 'Optional lobby plant decor mentioned days ahead is neither time-sensitive nor critical to event operations → Not urgent / Not important.',
    },
    {
      quad: 'NN',
      daySlot: 'early',
      channel: 'Email',
      from: 'Port Recreation Committee',
      subject: 'Survey on Preferred Theme for Annual Summer Picnic',
      body: 'Please vote by the end of next month on whether staff prefer a lakeside barbecue or bowling night for this year’s off-duty social gathering.',
      why: 'An off-duty social survey due next month has neither urgency nor relevance to the official port event → Not urgent / Not important.',
    },
  ];

  const quadMap = {
    UI: 'Urgent / Important',
    UN: 'Urgent / Not important',
    NI: 'Not urgent / Important',
    NN: 'Not urgent / Not important',
  };

  let iter = 0;
  while (results.length < count && iter < count * 6) {
    const evIdx = iter % events.length;
    const tplIdx = (iter + Math.floor(iter / events.length)) % templates.length;
    const round = Math.floor(iter / (events.length * templates.length));
    const [eventTitle, eventDateTime, earlyDay, sameDay] = events[evIdx];
    const tpl = templates[tplIdx];
    const timeHr = String(7 + ((iter * 3 + round * 2) % 9)).padStart(2, '0');
    const timeMin = String((iter * 11 + round * 17) % 60).padStart(2, '0');
    const sentDateTime = `${tpl.daySlot === 'same' ? sameDay : earlyDay} at ${timeHr}:${timeMin}`;
    const i = iter;
    iter++;

    const prompt = `You are coordinating incoming communications for the **${eventTitle}** (${eventDateTime}). Read this ${tpl.channel.toLowerCase()} received on **${sentDateTime}** from ${tpl.from} regarding "${tpl.subject}". What priority should you assign for your supervisor?`;
    if (!tracker.add(prompt)) continue;

    const correctLabel = quadMap[tpl.quad];
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      ['UI', 'UN', 'NI', 'NN'].map((qKey) => ({
        label: quadMap[qKey],
        rationale:
          qKey === tpl.quad
            ? `Correct — ${tpl.why}`
            : `Incorrect classification — ${tpl.why}`,
        isCorrect: qKey === tpl.quad,
      })),
      rng
    );

    results.push({
      id: `q_cbsa_inb_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_analytical',
      questionType: 'mcq',
      competencyTag: 'Analytical Thinking',
      subSkillTag: 'Inbox Priority Matrix (Urgent vs Important)',
      prompt,
      visualData: {
        kind: 'inbox_message',
        title: `CBSA Event Coordination Desk — Message #${101 + i}`,
        inboxMessage: {
          channel: tpl.channel,
          eventTitle,
          eventDateTime,
          from: tpl.from,
          to: 'CBSA Event Coordination Officer',
          sentDateTime,
          subject: tpl.subject,
          body: tpl.body,
          showPriorityGuide: true,
        },
      },
      options,
      correctAnswer,
      explanation: `**${correctLabel}:** ${tpl.why}`,
      distractorRationales,
      difficulty: tpl.quad === 'UN' || tpl.quad === 'NI' ? 3 : 2,
      targetSeconds: 60,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 3. Official CBSA Q8 & Q9 Format: 5-Option MOST Effective & LEAST Effective Client Service Orientation SJTs (246 Qs!)
 */
function generateClientService5OptionPairs(count, startOrder, rng, tracker) {
  const results = [];
  const baseCases = [
    {
      ctx: 'reviewing and finalizing a quarterly border-throughput report produced by another unit of the agency. You notice several data figures do not align across tables',
      most: 'Correct the misaligned data discrepancies accurately, note the exact adjustments made, and send the updated report back to your contact in the originating unit for confirmation.',
      least: 'Email the unit questioning the integrity and competence of the drafters for failing to pay attention to their own numbers.',
      mids: [
        'Evaluate the entire report and send back general high-level comments suggesting they re-check their spreadsheets.',
        'Ask every contributor to submit a written justification explaining how they collected their original figures.',
        'Compare the document to last year’s quarterly report privately before contacting anyone.',
      ],
    },
    {
      ctx: 'processing a returning family whose commercial-grade camera gear was mistakenly flagged as undeclared by a junior officer during a busy arrivals rush. The parent is upset and worried about missing their connecting train',
      most: 'Calmly apologize for the confusion, verify the prior Canadian registration receipt promptly, clear the documented gear accurately, and help them proceed smoothly without skipping compliance checks.',
      least: 'Tell the parent impatiently that they should have anticipated border mistakes and refuse to re-check their Canadian receipt.',
      mids: [
        'Ask the parent to fill out a five-page formal feedback complaint form before you examine their receipt.',
        'Call the junior officer over in front of the whole line to explain why they misread the form.',
        'Tell the family to wait quietly in the corner for forty minutes until shift change.',
      ],
    },
    {
      ctx: 'handling a commercial freight broker who calls frustrated because a customs release confirmation promised by your unit yesterday afternoon never arrived, delaying perishable produce',
      most: 'Acknowledge the delay professionally without blaming colleagues, verify the exact file status immediately, process or escalate the missing clearance right away, and confirm the realistic timeline.',
      least: 'Inform the broker sarcastically that perishable freight is their problem and hang up so you can clear your inbox.',
      mids: [
        'Tell the broker that yesterday’s shift is notorious for losing files and suggest calling them back tonight.',
        'Promise an immediate duty waiver you have no legal authority to grant just to end the call.',
        'Ask the broker to resubmit the entire shipment package from scratch next business day.',
      ],
    },
    {
      ctx: 'assisting a newly arrived international student at an airport secondary counter who is trembling, speaks limited English, and appears terrified by the inspection process',
      most: 'Speak calmly in plain language, arrange an approved interpreter or official-language assistance if needed, explain each inspection step respectfully, and verify their study permit thoroughly.',
      least: 'Raise your voice and repeat technical immigration jargon louder until they sign the form without understanding it.',
      mids: [
        'Wave them past secondary inspection without verifying their study permit so they feel less stressed.',
        'Ask an unrelated passenger standing nearby in line to translate confidential immigration questions aloud.',
        'Slide a dense legal brochure across the desk without speaking while completing their file silently.',
      ],
    },
    {
      ctx: 'receiving an urgent data request from a partner federal health inspector needing anonymized port arrival figures before a 16:00 inter-departmental briefing',
      most: 'Confirm the exact scope and statutory privacy rules, compile the accurate anonymized figures promptly before 16:00, and flag any known data caveats clearly.',
      least: 'Ignore the email because the inspector works for a different federal department rather than your immediate team.',
      mids: [
        'Send unverified raw passenger spreadsheets containing full personal passport numbers just to reply fast.',
        'Forward the request to three coworkers without checking whether anyone accepted ownership.',
        'Reply at 16:30 stating you were busy and offer to look at it next week.',
      ],
    },
    {
      ctx: 'serving a traveller using a wheelchair who arrives at a narrow primary inspection queue where stanchion belts have shifted inward, blocking smooth passage',
      most: 'Step out promptly to widen the stanchion pathway, welcome the traveller courteously, ensure unobstructed access to the counter, and complete full standard screening with dignity.',
      least: 'Remain seated behind the glass and tell the traveller to squeeze through or wait until the rest of the line clears.',
      mids: [
        'Call building maintenance to adjust the movable stanchion belts in an hour while the traveller waits.',
        'Skip standard identity verification to save the traveller the trouble of reaching the counter.',
        'Ask other passengers in line loudly to lift the wheelchair over the stanchion base.',
      ],
    },
    {
      ctx: 'discovering during a routine peer audit that a colleague accidentally entered the wrong harmonized tariff code on a small business importer’s assessment, causing a $340 overcharge',
      most: 'Notify your colleague respectfully and follow official CBSA adjustment procedures promptly so the importer receives an accurate reassessment without unnecessary delay.',
      least: 'Hide the overcharge so neither your unit nor your colleague has to process correction paperwork.',
      mids: [
        'Wait to see whether the small business notices the $340 overcharge and files a formal appeal on their own.',
        'Post the colleague’s mistake in the break-room group chat as a warning to others.',
        'Manually alter the receipt with correction fluid without logging an official reassessment.',
      ],
    },
    {
      ctx: 'dealing with a loud traveller selected for mandatory secondary luggage examination who accuses you in front of twenty bystanders of unfair personal targeting',
      most: 'Maintain composed posture and respectful tone, calmly explain the neutral statutory basis of secondary checks in plain language, protect their privacy as much as possible, and complete the inspection professionally.',
      least: 'Argue back angrily in front of the crowd and threaten to search their bags twice as slowly unless they apologize.',
      mids: [
        'Cancel the secondary examination immediately to stop the public scene.',
        'Refuse to answer any procedural questions and work in hostile silence.',
        'Invite nearby bystanders to watch closely so they can serve as witnesses against the traveller.',
      ],
    },
  ];

  const settings = [
    'Pearson Arrivals Hall', 'Vancouver Cruise Terminal', 'Montréal-Trudeau Inspection Desk',
    'Windsor Commercial Plaza', 'Peace Bridge Secondary Office', 'Pacific Highway Land Crossing',
    'Halifax Container Office', 'Calgary International Customs', 'Ottawa HQ Operations Desk',
    'Lacolle Commercial Wing', 'Coutts Inspection Bay', 'Fort Erie Service Counter',
    'Winnipeg Air Cargo Desk', 'Sarnia Bridge Operations', 'Victoria Ferry Terminal', 'Quebec City Seaport',
  ];

  const shifts = ['morning', 'midday', 'afternoon', 'evening', 'weekend'];
  let iter = 0;
  while (results.length < count && iter < count * 6) {
    const baseIdx = iter % baseCases.length;
    const locIdx = (iter + Math.floor(iter / baseCases.length)) % settings.length;
    const round = Math.floor(iter / (baseCases.length * settings.length));
    const base = baseCases[baseIdx];
    const loc = settings[locIdx];
    const askMost = (iter + Math.floor(iter / settings.length)) % 2 === 0;
    const shift = shifts[(iter + round * 2) % shifts.length];
    iter++;

    const prompt = `During a ${shift} shift at ${loc}, you are ${base.ctx}.\n\n**What would be the ${askMost ? 'MOST effective' : 'LEAST effective'} response to this situation?**`;
    if (!tracker.add(prompt)) continue;

    const entries = [
      {
        label: base.most,
        rationale: askMost
          ? 'Correct — MOST effective: balances professionalism, accuracy, timeliness, courtesy, and full regulatory integrity.'
          : 'Incorrect — this is actually the MOST effective client-service response, not the least effective.',
        isCorrect: askMost,
      },
      {
        label: base.least,
        rationale: !askMost
          ? 'Correct — LEAST effective: disrespectful, counterproductive, or breaches core CBSA service and integrity standards.'
          : 'Incorrect — this is the LEAST effective response (damages trust, fairness, or compliance).',
        isCorrect: !askMost,
      },
      ...base.mids.map((m) => ({
        label: m,
        rationale: askMost
          ? 'Sub-optimal — creates unnecessary delay, shifts ownership, or falls short of proactive client service.'
          : 'Sub-optimal, yet less harmful than outright hostility, privacy breaches, or refusing duty.',
        isCorrect: false,
      })),
    ];

    const { options, correctAnswer, distractorRationales } = buildShuffled5Mcq(entries, rng);
    results.push({
      id: `q_cbsa_cso_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_client',
      questionType: 'sjt',
      competencyTag: 'Client Service Orientation',
      subSkillTag: askMost ? 'MOST Effective Response (5-Option)' : 'LEAST Effective Response (5-Option)',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: askMost
        ? `The **MOST effective** response (${correctAnswer}) resolves the issue proactively with fairness, accuracy, and respectful plain-language communication.`
        : `The **LEAST effective** response (${correctAnswer}) undermines professionalism, fairness, or service accountability.`,
      distractorRationales,
      difficulty: askMost ? 2 : 3,
      targetSeconds: 65,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 4A. Official CBSA Q11 Format: Scrambled Sentence Unscrambling + Positional Letter Code (90 Verified Unique Sentences!)
 */
const CLEAN_CBSA_SENTENCES = [
  'Officers inspect every commercial manifest before releasing imported cargo',
  'Travellers must declare all currency exceeding ten thousand dollars',
  'Border teams verify identification documents at every primary booth',
  'All customs records will remain archived for seven calendar years',
  'Inspectors check wooden shipping crates for prohibited agricultural pests',
  'Supervisors review daily incident logs before every shift handover',
  'Every arriving passenger completes a truthful written customs declaration',
  'Trained handlers deploy detector dogs across busy baggage halls',
  'Commercial carriers transmit electronic freight data prior to arrival',
  'Security teams monitor restricted port gates throughout overnight shifts',
  'Marine units board foreign vessels entering Canadian coastal waters',
  'Clear reports help prosecutors evaluate complex border seizure cases',
  'Officers explain secondary screening rules using calm plain language',
  'Accurate measurements prevent costly errors during freight weight audits',
  'Federal directives protect public safety across all Canadian crossings',
  'Unlicensed firearms remain strictly prohibited at every international port',
  'Staff update emergency contact rosters before winter storms arrive',
  'Courteous service builds lasting public confidence during busy travel',
  'Auditors reconcile invoice totals against verified warehouse pallet counts',
  'Inspectors seal seized exhibits inside numbered tamper-evident evidence bags',
  'Primary lanes stay open during scheduled terminal maintenance windows',
  'Drivers present valid permits before crossing international commercial bridges',
  'Analysts track recurring smuggling routes using shared intelligence databases',
  'Fresh produce shipments require prompt agricultural inspection upon entry',
  'Trainees practise structured questioning techniques during national academy simulations',
  'Bilingual signage guides arriving visitors clearly through airport terminals',
  'Officers verify passport expiry dates under ultraviolet inspection lamps',
  'Shift leaders assign extra staff whenever holiday traffic surges',
  'Written policies outline strict privacy rules for traveller records',
  'Hazardous chemical tankers follow dedicated lanes near port exits',
  'Electronic kiosks accelerate routine clearance for returning Canadian residents',
  'Inspectors photograph damaged container seals immediately after initial discovery',
  'Team members share verified alerts promptly across regional ports',
  'Fair screening procedures apply equally to every arriving individual',
  'Duty rates depend directly upon accurate product tariff classifications',
  'Customs brokers submit amended invoices before final cargo release',
  'Portable scanners reveal concealed compartments hidden inside heavy trailers',
  'Officers document every witness statement accurately using neutral wording',
  'Quarantine protocols protect local farms from invasive foreign insects',
  'Safety vests improve officer visibility along busy highway approaches',
  'Dispatchers coordinate rapid medical response during terminal passenger emergencies',
  'Clear headings make technical inspection memos easier to read',
  'Officers verify diplomatic credentials through official federal registry channels',
  'Detailed notes support reliable testimony during subsequent court hearings',
  'Border crews inspect railcars crossing remote northern freight corridors',
  'Supervisors approve overtime schedules whenever severe weather delays flights',
  'Importers retain original purchase receipts for routine compliance reviews',
  'Inspectors test radiation portals daily to guarantee dependable detection',
  'Calm communication reduces tension during lengthy secondary baggage examinations',
  'Accurate timestamps establish clear timelines across complex operational investigations',
  'Officers consult reference manuals whenever unfamiliar regulatory questions arise',
  'Regional coordinators align staffing plans with seasonal cruise arrivals',
  'Secure vaults protect confiscated currency until formal forfeiture concludes',
  'Plain wording eliminates confusion in official correspondence with citizens',
  'Officers check vehicle identification numbers against national theft registries',
  'Warehouse clerks stack inspected pallets neatly inside designated zones',
  'Training officers evaluate candidate judgment across realistic workplace exercises',
  'Strict continuity logs track every exhibit from seizure onward',
  'Inspectors verify temperature sensors inside refrigerated pharmaceutical freight containers',
  'Bilingual officers assist francophone travellers smoothly across federal ports',
  'Prompt triage prevents minor lane stalls from blocking highways',
  'Officers confirm export permits before loading restricted wildlife specimens',
  'Concise summaries highlight essential facts without unnecessary bureaucratic jargon',
  'Inspectors review crew rosters whenever cargo ships dock overnight',
  'Teamwork ensures safe handling during simultaneous high-priority port alerts',
  'Officers safeguard confidential databases against unauthorized internal workplace browsing',
  'Digital manifests speed up verification for trusted commercial shippers',
  'Inspectors examine altered stamps closely using precision magnifying lenses',
  'Written warnings explain regulatory obligations clearly to first-time importers',
  'Emergency drills prepare port teams for unexpected chemical spills',
  'Officers maintain respectful posture even when travellers express frustration',
  'Accurate spelling strengthens credibility across every official federal record',
  'Port directors review quarterly metrics to improve queue efficiency',
  'Inspectors separate undeclared items carefully before calculating applicable duties',
  'Active verbs clarify exactly which officer completed each procedure',
  'Dedicated lanes help emergency ambulances cross international bridges rapidly',
  'Officers verify guardianship letters when minors travel across borders',
  'Structured checklists prevent overlooked steps during intensive truck searches',
  'Inspectors check lifejackets before boarding small coastal patrol boats',
  'Clear policies guide ethical conduct across every public agency',
  'Officers record serial numbers carefully whenever electronics enter custody',
  'Timely updates keep arriving passengers informed during system outages',
  'Inspectors confirm phytosanitary certificates for all imported nursery plants',
  'Professional integrity guides every decision at Canadian entry points',
  'Auditors inspect bonded warehouses periodically to verify inventory compliance',
  'Officers direct oversized loads safely around low overhead canopies',
  'Neutral tone ensures objective reporting free from personal assumptions',
  'Inspectors verify valid insurance before clearing visiting commercial coaches',
  'Coordinated teams protect Canadian communities while facilitating lawful trade',
  'Thorough preparation builds steady confidence for timed federal examinations',
];

function generateScrambledSentenceQuestions(count, startOrder, rng, tracker) {
  const results = [];
  const queryModes = [
    {
      desc: 'the **first letter of the second word** followed by the **last letter of the last word**',
      extract: (words) => [words[1][0].toUpperCase(), words[words.length - 1].slice(-1).toUpperCase(), `2nd word "${words[1]}" → ${words[1][0].toUpperCase()}, last word "${words[words.length - 1]}" → ${words[words.length - 1].slice(-1).toUpperCase()}`],
    },
    {
      desc: 'the **first letter of the first word** followed by the **first letter of the last word**',
      extract: (words) => [words[0][0].toUpperCase(), words[words.length - 1][0].toUpperCase(), `1st word "${words[0]}" → ${words[0][0].toUpperCase()}, last word "${words[words.length - 1]}" → ${words[words.length - 1][0].toUpperCase()}`],
    },
    {
      desc: 'the **first letter of the third word** followed by the **last letter of the last word**',
      extract: (words) => [words[2][0].toUpperCase(), words[words.length - 1].slice(-1).toUpperCase(), `3rd word "${words[2]}" → ${words[2][0].toUpperCase()}, last word "${words[words.length - 1]}" → ${words[words.length - 1].slice(-1).toUpperCase()}`],
    },
  ];

  for (let i = 0; i < count && i < CLEAN_CBSA_SENTENCES.length; i++) {
    const sentence = CLEAN_CBSA_SENTENCES[i];
    const words = sentence.split(' ');
    // Alphabetically scramble lowercase words (exact style of Official CBSA Q11!)
    const scrambled = [...words].map((w) => w.toLowerCase()).sort((a, b) => a.localeCompare(b)).join(' ');
    const mode = queryModes[i % queryModes.length];
    const [l1, l2, trace] = mode.extract(words);
    const ansPair = `${l1} ${l2}`;

    // Build 4 realistic distinct 2-letter distractors drawn from actual words in the sentence!
    const candLetters1 = [...new Set(words.map((w) => w[0].toUpperCase()))];
    const candLetters2 = [...new Set(words.map((w) => w.slice(-1).toUpperCase()))];
    const wrongs = new Set();
    let guard = 0;
    while (wrongs.size < 4 && guard < 100) {
      const a = candLetters1[Math.floor(rng() * candLetters1.length)];
      const b = candLetters2[Math.floor(rng() * candLetters2.length)];
      const pair = `${a} ${b}`;
      if (pair !== ansPair) wrongs.add(pair);
      guard++;
    }

    const prompt = `First, arrange the following words to form a complete sentence:\n\n\`${scrambled}\`\n\nSecond, select the option showing ${mode.desc} of the completed sentence:`;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffled5Mcq(
      [
        {
          label: ansPair,
          rationale: `Correct — Unscrambled sentence: "${sentence}." (${trace}).`,
          isCorrect: true,
        },
        ...[...wrongs].map((w) => ({
          label: w,
          rationale: `Incorrect — the properly reconstructed sentence is "${sentence}." (${trace} → ${ansPair}).`,
          isCorrect: false,
        })),
      ],
      rng
    );

    results.push({
      id: `q_cbsa_scr_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_writing',
      questionType: 'mcq',
      competencyTag: 'Writing Skills',
      subSkillTag: 'Scrambled Sentence & Letter Index',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: `Complete sentence: **"${sentence}."** — ${trace}, giving **${ansPair}**.`,
      distractorRationales,
      difficulty: 3,
      targetSeconds: 65,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 4B. Official CBSA Q10 Format: 5-Word Closest-Meaning / Synonym Pair Matching (80 Unique Sets, 5 options A–E!)
 */
const SYNONYM_FIVE_SETS = [
  ['Verify', 'Confirm', 'Delay', 'Archive', 'Discard', 'Both "Verify" and "Confirm" mean establish truth or accuracy.'],
  ['Concise', 'Brief', 'Verbose', 'Fragile', 'Noisy', 'Both "Concise" and "Brief" mean short and to the point.'],
  ['Seize', 'Confiscate', 'Permit', 'Export', 'Insure', 'Both "Seize" and "Confiscate" mean take possession under authority.'],
  ['Impartial', 'Unbiased', 'Hostile', 'Hasty', 'Secret', 'Both "Impartial" and "Unbiased" mean fair and neutral.'],
  ['Discrepancy', 'Mismatch', 'Consensus', 'Receipt', 'Schedule', 'Both "Discrepancy" and "Mismatch" refer to an inconsistency.'],
  ['Expedite', 'Accelerate', 'Postpone', 'Cancel', 'Obstruct', 'Both "Expedite" and "Accelerate" mean speed up a process.'],
  ['Mandatory', 'Required', 'Optional', 'Trivial', 'Sudden', 'Both "Mandatory" and "Required" mean compulsory.'],
  ['Conceal', 'Hide', 'Display', 'Measure', 'Approve', 'Both "Conceal" and "Hide" mean keep out of sight.'],
  ['Prohibited', 'Forbidden', 'Allowed', 'Taxed', 'Wrapped', 'Both "Prohibited" and "Forbidden" mean banned by rule.'],
  ['Scrutinize', 'Examine', 'Ignore', 'Glance', 'Drop', 'Both "Scrutinize" and "Examine" mean inspect closely.'],
  ['Authentic', 'Genuine', 'Counterfeit', 'Expired', 'Torn', 'Both "Authentic" and "Genuine" mean real and valid.'],
  ['Counterfeit', 'Spurious', 'Certified', 'Sealed', 'Weighed', 'Both "Counterfeit" and "Spurious" mean fake or forged.'],
  ['Mitigate', 'Reduce', 'Worsen', 'Record', 'Repeat', 'Both "Mitigate" and "Reduce" mean lessen severity.'],
  ['Rectify', 'Correct', 'Damage', 'Ignore', 'Hide', 'Both "Rectify" and "Correct" mean fix an error.'],
  ['Corroborate', 'Substantiate', 'Refute', 'Omit', 'Guess', 'Both "Corroborate" and "Substantiate" mean support with proof.'],
  ['Ambiguous', 'Unclear', 'Explicit', 'Exact', 'Signed', 'Both "Ambiguous" and "Unclear" mean open to confusion.'],
  ['Explicit', 'Definite', 'Vague', 'Silent', 'Brief', 'Both "Explicit" and "Definite" mean clearly stated.'],
  ['Prudent', 'Cautious', 'Reckless', 'Loud', 'Late', 'Both "Prudent" and "Cautious" mean careful and sensible.'],
  ['Vigilant', 'Alert', 'Drowsy', 'Careless', 'Calm', 'Both "Vigilant" and "Alert" mean watchful against danger.'],
  ['Diligent', 'Thorough', 'Hasty', 'Slack', 'Brief', 'Both "Diligent" and "Thorough" mean painstakingly careful.'],
  ['Redundant', 'Repetitive', 'Essential', 'Unique', 'Clear', 'Both "Redundant" and "Repetitive" mean unnecessarily duplicated.'],
  ['Interim', 'Temporary', 'Permanent', 'Final', 'Annual', 'Both "Interim" and "Temporary" mean provisional.'],
  ['Divulge', 'Disclose', 'Withhold', 'Lock', 'Audit', 'Both "Divulge" and "Disclose" mean reveal information.'],
  ['Facilitate', 'Assist', 'Hinder', 'Block', 'Delay', 'Both "Facilitate" and "Assist" mean help make easier.'],
  ['Impede', 'Obstruct', 'Clear', 'Guide', 'Open', 'Both "Impede" and "Obstruct" mean block or slow progress.'],
  ['Equitable', 'Fair', 'Arbitrary', 'Harsh', 'Slow', 'Both "Equitable" and "Fair" mean just and even-handed.'],
  ['Coherent', 'Logical', 'Chaotic', 'Broken', 'Short', 'Both "Coherent" and "Logical" mean well-structured and clear.'],
  ['Candid', 'Forthright', 'Evasive', 'Shy', 'Quiet', 'Both "Candid" and "Forthright" mean honest and direct.'],
  ['Furtive', 'Secretive', 'Open', 'Polite', 'Calm', 'Both "Furtive" and "Secretive" mean stealthy or sly.'],
  ['Hazardous', 'Dangerous', 'Harmless', 'Clean', 'Dry', 'Both "Hazardous" and "Dangerous" mean posing risk of harm.'],
  ['Innocuous', 'Harmless', 'Toxic', 'Sharp', 'Heavy', 'Both "Innocuous" and "Harmless" mean safe and non-threatening.'],
  ['Revoke', 'Cancel', 'Renew', 'Issue', 'Sign', 'Both "Revoke" and "Cancel" mean officially withdraw validity.'],
  ['Supersede', 'Replace', 'Keep', 'Copy', 'Print', 'Both "Supersede" and "Replace" mean take the place of.'],
  ['Pertinent', 'Relevant', 'Unrelated', 'Dated', 'Minor', 'Both "Pertinent" and "Relevant" mean directly connected to the issue.'],
  ['Extraneous', 'Irrelevant', 'Vital', 'Core', 'Exact', 'Both "Extraneous" and "Irrelevant" mean unrelated to the matter.'],
  ['Prompt', 'Immediate', 'Delayed', 'Slow', 'Rare', 'Both "Prompt" and "Immediate" mean done without delay.'],
  ['De-escalate', 'Defuse', 'Provoke', 'Shout', 'Rush', 'Both "De-escalate" and "Defuse" mean calm down tension.'],
  ['Belligerent', 'Hostile', 'Friendly', 'Calm', 'Polite', 'Both "Belligerent" and "Hostile" mean aggressively combative.'],
  ['Amicable', 'Cordial', 'Bitter', 'Tense', 'Strict', 'Both "Amicable" and "Cordial" mean friendly and cooperative.'],
  ['Plausible', 'Believable', 'Absurd', 'False', 'Blank', 'Both "Plausible" and "Believable" mean reasonably credible.'],
  ['Fabricate', 'Invent', 'Verify', 'Cite', 'Quote', 'Both "Fabricate" and "Invent" mean make up falsely.'],
  ['Verbatim', 'Exact', 'Rough', 'Short', 'Loose', 'Both "Verbatim" and "Exact" mean word-for-word accurate.'],
  ['Comply', 'Adhere', 'Violate', 'Ignore', 'Refuse', 'Both "Comply" and "Adhere" mean follow rules faithfully.'],
  ['Contravene', 'Violate', 'Uphold', 'Obey', 'Draft', 'Both "Contravene" and "Violate" mean break a statute or rule.'],
  ['Relinquish', 'Surrender', 'Retain', 'Claim', 'Store', 'Both "Relinquish" and "Surrender" mean hand over or give up.'],
  ['Disseminate', 'Distribute', 'Hoard', 'Delete', 'Hide', 'Both "Disseminate" and "Distribute" mean spread or circulate widely.'],
  ['Ascertain', 'Determine', 'Guess', 'Forget', 'Doubt', 'Both "Ascertain" and "Determine" mean find out with certainty.'],
  ['Tangible', 'Concrete', 'Abstract', 'Vague', 'Imagined', 'Both "Tangible" and "Concrete" mean real and perceptible.'],
  ['Inadvertent', 'Accidental', 'Planned', 'Wilful', 'Strict', 'Both "Inadvertent" and "Accidental" mean unintentional.'],
  ['Deliberate', 'Intentional', 'Random', 'Sudden', 'Brief', 'Both "Deliberate" and "Intentional" mean done on purpose.'],
  ['Nominal', 'Minimal', 'Massive', 'Costly', 'Wide', 'Both "Nominal" and "Minimal" mean very small or token.'],
  ['Paramount', 'Supreme', 'Minor', 'Equal', 'Local', 'Both "Paramount" and "Supreme" mean highest in importance.'],
  ['Stringent', 'Strict', 'Lax', 'Mild', 'Loose', 'Both "Stringent" and "Strict" mean rigorous and exacting.'],
  ['Lax', 'Lenient', 'Rigid', 'Firm', 'Harsh', 'Both "Lax" and "Lenient" mean not strict.'],
  ['Subtle', 'Faint', 'Blatant', 'Loud', 'Bold', 'Both "Subtle" and "Faint" mean slight and hard to detect.'],
  ['Flagrant', 'Blatant', 'Hidden', 'Quiet', 'Mild', 'Both "Flagrant" and "Blatant" mean shockingly obvious.'],
  ['Subsequent', 'Following', 'Prior', 'Early', 'Past', 'Both "Subsequent" and "Following" mean coming after in time.'],
  ['Precede', 'Antedate', 'Follow', 'End', 'Pause', 'Both "Precede" and "Antedate" mean come earlier in time.'],
  ['Alleviate', 'Ease', 'Worsen', 'Raise', 'Force', 'Both "Alleviate" and "Ease" mean make less severe.'],
  ['Exacerbate', 'Aggravate', 'Soothe', 'Fix', 'Calm', 'Both "Exacerbate" and "Aggravate" mean make a problem worse.'],
  ['Consensus', 'Agreement', 'Dispute', 'Split', 'Vote', 'Both "Consensus" and "Agreement" mean shared harmony of views.'],
  ['Anomaly', 'Irregularity', 'Standard', 'Norm', 'Rule', 'Both "Anomaly" and "Irregularity" mean deviation from normal.'],
  ['Concur', 'Agree', 'Oppose', 'Reject', 'Wait', 'Both "Concur" and "Agree" mean share the same view.'],
  ['Refute', 'Disprove', 'Prove', 'Back', 'Sign', 'Both "Refute" and "Disprove" mean show a claim is false.'],
  ['Reiterate', 'Repeat', 'Skip', 'Drop', 'Erase', 'Both "Reiterate" and "Repeat" mean state again for clarity.'],
  ['Succinct', 'Terse', 'Rambling', 'Long', 'Flowery', 'Both "Succinct" and "Terse" mean expressed in very few words.'],
  ['Resilient', 'Hardy', 'Brittle', 'Weak', 'Tired', 'Both "Resilient" and "Hardy" mean able to withstand tough conditions.'],
  ['Volatile', 'Unstable', 'Steady', 'Calm', 'Fixed', 'Both "Volatile" and "Unstable" mean prone to sudden dangerous shifts.'],
  ['Feasible', 'Workable', 'Absurd', 'Blocked', 'Void', 'Both "Feasible" and "Workable" mean practical and achievable.'],
  ['Viable', 'Sustainable', 'Defunct', 'Broken', 'Closed', 'Both "Viable" and "Sustainable" mean capable of continuing successfully.'],
  ['Erratic', 'Unpredictable', 'Steady', 'Smooth', 'Even', 'Both "Erratic" and "Unpredictable" mean inconsistent or irregular.'],
  ['Conspicuous', 'Noticeable', 'Hidden', 'Tiny', 'Dim', 'Both "Conspicuous" and "Noticeable" mean standing out clearly.'],
  ['Oblivious', 'Unaware', 'Mindful', 'Watchful', 'Sharp', 'Both "Oblivious" and "Unaware" mean failing to notice surroundings.'],
  ['Cognizant', 'Aware', 'Blind', 'Asleep', 'Lost', 'Both "Cognizant" and "Aware" mean having conscious knowledge.'],
  ['Exemplary', 'Model', 'Poor', 'Flawed', 'Crude', 'Both "Exemplary" and "Model" describe an ideal standard.'],
  ['Egregious', 'Shocking', 'Minor', 'Petty', 'Mild', 'Both "Egregious" and "Shocking" mean outrageously bad.'],
  ['Exigent', 'Urgent', 'Routine', 'Casual', 'Idle', 'Both "Exigent" and "Urgent" mean demanding immediate action.'],
  ['Transparent', 'Open', 'Opaque', 'Secret', 'Dark', 'Both "Transparent" and "Open" mean clear and accountable.'],
  ['Preclude', 'Prevent', 'Allow', 'Invite', 'Spark', 'Both "Preclude" and "Prevent" mean stop something from occurring.'],
  ['Salient', 'Key', 'Trivial', 'Faint', 'Minor', 'Both "Salient" and "Key" mean most prominent or essential.'],
];

function generate5WordSynonymPairs(count, startOrder, rng, tracker) {
  const results = [];
  const allPairs = [
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 3], [2, 4], [2, 5],
    [3, 4], [3, 5], [4, 5],
  ];

  for (let i = 0; i < count && i < SYNONYM_FIVE_SETS.length; i++) {
    const [wA, wB, d1, d2, d3, why] = SYNONYM_FIVE_SETS[i];
    // Place the 2 synonyms in shuffled positions 1..5
    const items = shuffle(
      [
        { word: wA, isSyn: true },
        { word: wB, isSyn: true },
        { word: d1, isSyn: false },
        { word: d2, isSyn: false },
        { word: d3, isSyn: false },
      ],
      rng
    );
    const synPos = [];
    items.forEach((it, idx) => {
      if (it.isSyn) synPos.push(idx + 1);
    });
    const ansLabel = `${synPos[0]} and ${synPos[1]}`;
    const wrongPairs = shuffle(
      allPairs.filter(([a, b]) => !(a === synPos[0] && b === synPos[1])),
      rng
    )
      .slice(0, 4)
      .map(([a, b]) => `${a} and ${b}`);

    const listText = items.map((it, idx) => `${idx + 1}. ${it.word}`).join('\n');
    const prompt = `Indicate the option corresponding to the **pair of words that have the same or closest meaning**:\n\n${listText}`;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffled5Mcq(
      [
        { label: ansLabel, rationale: `Correct — #${synPos[0]} (${items[synPos[0] - 1].word}) and #${synPos[1]} (${items[synPos[1] - 1].word}): ${why}`, isCorrect: true },
        ...wrongPairs.map((wp) => ({
          label: wp,
          rationale: `Incorrect — those two words do not share the same meaning. ${why}`,
          isCorrect: false,
        })),
      ],
      rng
    );

    results.push({
      id: `q_cbsa_syn_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_writing',
      questionType: 'mcq',
      competencyTag: 'Writing Skills',
      subSkillTag: '5-Word Synonym Pair Matching',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: `**${ansLabel}** (${items[synPos[0] - 1].word} & ${items[synPos[1] - 1].word}): ${why}`,
      distractorRationales,
      difficulty: (i % 3) + 1,
      targetSeconds: 30,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * Generates ALL 984 Official-Format CBSA OTEE Questions (plus 16 legacy = EXACTLY 1,000 CBSA Qs, 250 per competency!)
 */
export function generateAllOfficialCbsaQuestions(rng, tracker) {
  // Competency 1: Reasoning Skills (246 new + 4 legacy = 250)
  //  100 Exact User Reasoning + 40 Identity Lists + 40 Spot-the-Diff SVGs + 26 Number Seq + 20 Pure Letter + 20 Letter+Number
  const user100 = generateUserReasoning100(100, rng, tracker);
  const idLists = generateIdentityCodeLists(40, 210, rng, tracker);
  const spotDiffs = generateSpotTheDifferenceSvgs(40, 260, rng, tracker);
  const numSeqs = generateNumberSequences(26, 310, rng, tracker);
  const letterSeqs = generatePureLetterPatterns(20, 345, rng, tracker);
  const numLetterSeqs = generateNumberLetterPatterns(20, 370, rng, tracker);

  // Competency 2: Analytical Thinking (246 new + 4 legacy = 250)
  //  120 Inbox Priority Matrix + 66 Port Analysis + 24 Must Be False + 24 Classification + 12 Bar Chart SVGs
  const inboxPriority = generateInboxPriorityQuestions(120, 400, rng, tracker);
  const { analytical: portAnalysis } = generateCbsaAnalyticalAndClientQuestions(66, 0, 530, 700, rng, tracker);
  const mustBeFalse = generateMustBeFalseQuestions(24, 610, rng, tracker);
  const classification = generateClassificationOddOneOut(24, 640, rng, tracker);
  const barCharts = generateBarChartQuestions({
    examId: 'exam_cbsa_otee',
    sectionId: 'sec_cbsa_analytical',
    competencyTag: 'Analytical Thinking',
    prefix: 'q_cbsa_cht',
    count: 12,
    startOrder: 670,
    rng,
    tracker,
    offset: 0,
  });

  // Competency 3: Client Service Orientation (246 new + 4 legacy = 250)
  //  125 Crisp Direct Client Service + 105 Official 5-Option MOST/LEAST + 16 Religious/Cultural Diversity Scenarios
  const crispClient = generateCrispClientService125(125, 700, rng, tracker);
  const clientService5 = generateClientService5OptionPairs(105, 840, rng, tracker);
  const cbsaDiversity = generateCulturalDiversityQuestions({
    examId: 'exam_cbsa_otee',
    sectionId: 'sec_cbsa_client',
    competencyTag: 'Client Service Orientation',
    prefix: 'q_cbsa_div',
    count: 16,
    startOrder: 960,
    rng,
    tracker,
    offset: 0,
  });

  // Competency 4: Writing Skills (246 new + 4 legacy = 250)
  //  90 Scrambled Sentences + Letter Codes + 80 5-Word Synonym Pairs + 76 Crisp Plain-Language Editing
  const scrambled = generateScrambledSentenceQuestions(90, 1000, rng, tracker);
  const synPairs = generate5WordSynonymPairs(80, 1100, rng, tracker);
  const plainEditing = generateGrammarEditingQuestions({
    examId: 'exam_cbsa_otee',
    sectionId: 'sec_cbsa_writing',
    competencyTag: 'Writing Skills',
    prefix: 'q_cbsa_edt',
    count: 76,
    startOrder: 1200,
    rng,
    tracker,
    style: 'cbsa',
  });

  return [
    ...user100,
    ...idLists,
    ...spotDiffs,
    ...numSeqs,
    ...letterSeqs,
    ...numLetterSeqs,
    ...inboxPriority,
    ...portAnalysis,
    ...mustBeFalse,
    ...classification,
    ...barCharts,
    ...crispClient,
    ...clientService5,
    ...cbsaDiversity,
    ...scrambled,
    ...synPairs,
    ...plainEditing,
  ];
}
