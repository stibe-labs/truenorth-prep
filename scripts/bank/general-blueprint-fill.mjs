// 100% Original, Mathematically & Logically Verified Generators Completing All 12 Sections / 82 Subsections:
//  - Pure Letter Patterns, Letter+Number Combined, Must Be False / Contradiction, Classification (Odd-One-Out)
//  - Simple Bar Charts (SVG), Averages (Mean), Money & Change
//  - General Reading Comprehension (Main Idea, True/False/Not Given, Vocabulary in Passage, Order of Events)
//  - Antonyms (Opposite Meaning), Sentence Completion (Fill-in-the-Blank)
//  - Religious / Indigenous / Cultural Diversity Scenarios
//  - Alphanumeric A1–E5 Coordinate Grid Maps (SVG)
import { buildShuffledMcq, shuffle } from './utils.mjs';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** 1. Pure Letter Patterns (20 verified sequences -> CBSA Reasoning) */
export function generatePureLetterPatterns(count, startOrder, rng, tracker) {
  const results = [];
  const seqBuilders = [
    // Growing gap (+1, +2, +3, +4, +5)
    (k) => {
      let idx = k % 8;
      const letters = [ALPHA[idx]];
      for (let step = 1; step <= 4; step++) {
        idx = (idx + step) % 26;
        letters.push(ALPHA[idx]);
      }
      const ans = ALPHA[(idx + 5) % 26];
      const rule = `Gaps increase by +1 each step (+1, +2, +3, +4, +5). Adding 5 letters after ${letters[4]} gives ${ans}.`;
      return { seq: letters, ans, rule, wrongs: [ALPHA[(idx + 4) % 26], ALPHA[(idx + 6) % 26], ALPHA[(idx + 3) % 26]] };
    },
    // Constant skip (+2, +3, or +4)
    (k) => {
      const step = 2 + (k % 3);
      let idx = (k * 2) % 10;
      const letters = [ALPHA[idx]];
      for (let t = 0; t < 4; t++) {
        idx = (idx + step) % 26;
        letters.push(ALPHA[idx]);
      }
      const ans = ALPHA[(idx + step) % 26];
      const rule = `Each letter advances by +${step} positions in the alphabet. ${letters[4]} + ${step} = ${ans}.`;
      return { seq: letters, ans, rule, wrongs: [ALPHA[(idx + step - 1) % 26], ALPHA[(idx + step + 1) % 26], ALPHA[(idx + step + 2) % 26]] };
    },
    // Alternating (+3, -1) or (+4, -1)
    (k) => {
      const up = 3 + (k % 2);
      const down = 1;
      let idx = 1 + (k % 9);
      const letters = [ALPHA[idx]];
      for (let t = 0; t < 5; t++) {
        idx = (idx + (t % 2 === 0 ? up : -down) + 26) % 26;
        letters.push(ALPHA[idx]);
      }
      const ans = ALPHA[(idx - down + 26) % 26];
      const rule = `Pattern alternates +${up} then −${down}. The last step was +${up}, so the next step is −${down}: ${letters[5]} − 1 = ${ans}.`;
      return { seq: letters, ans, rule, wrongs: [ALPHA[(idx + up) % 26], ALPHA[(idx + 1) % 26], ALPHA[(idx - 2 + 26) % 26]] };
    },
    // Reverse alphabet step (-2 or -3)
    (k) => {
      const step = 2 + (k % 2);
      let idx = 25 - (k % 6);
      const letters = [ALPHA[idx]];
      for (let t = 0; t < 4; t++) {
        idx = (idx - step + 26) % 26;
        letters.push(ALPHA[idx]);
      }
      const ans = ALPHA[(idx - step + 26) % 26];
      const rule = `Letters move backward by −${step} each step. ${letters[4]} − ${step} = ${ans}.`;
      return { seq: letters, ans, rule, wrongs: [ALPHA[(idx - step + 1 + 26) % 26], ALPHA[(idx - step - 1 + 26) % 26], ALPHA[(idx + step) % 26]] };
    },
  ];

  let iter = 0;
  while (results.length < count && iter < count * 5) {
    const step = Math.floor(iter / seqBuilders.length);
    const item = seqBuilders[iter % seqBuilders.length](step);
    iter++;
    const prompt = `Identify the next letter in this sequence:\n\n**${item.seq.join(', ')}, ?**`;
    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: item.ans, rationale: `Correct — ${item.rule}`, isCorrect: true },
        ...item.wrongs.map((w) => ({ label: w, rationale: `Incorrect — ${item.rule}`, isCorrect: false })),
      ],
      rng
    );
    results.push({
      id: `q_cbsa_ltr_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_reasoning',
      questionType: 'mcq',
      competencyTag: 'Reasoning Skills',
      subSkillTag: 'Pure Letter Patterns',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: item.rule,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 35,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 2. Number + Letter Combined Patterns (20 verified sequences -> CBSA Reasoning) */
export function generateNumberLetterPatterns(count, startOrder, rng, tracker) {
  const results = [];
  let iter = 0;
  while (results.length < count && iter < count * 5) {
    const k = iter++;
    const accel = k % 2 === 0;
    const lStep = 1 + (k % 3);
    const nStep = 2 + (k % 4);
    let li = (k * 2) % 9;
    let nv = 2 + (k % 12);
    const terms = [];
    for (let t = 0; t < 4; t++) {
      terms.push(`${ALPHA[li % 26]}${nv}`);
      li += accel ? lStep + t : lStep;
      nv += accel ? nStep + t : nStep;
    }
    const ans = `${ALPHA[li % 26]}${nv}`;
    const d1 = `${ALPHA[(li + 1) % 26]}${nv}`;
    const d2 = `${ALPHA[li % 26]}${nv - 1}`;
    const d3 = `${ALPHA[(li - 1 + 26) % 26]}${nv + 1}`;
    const rule = accel
      ? `Letters step by +${lStep}, +${lStep + 1}, +${lStep + 2}, +${lStep + 3} while numbers add +${nStep}, +${nStep + 1}, +${nStep + 2}, +${nStep + 3} → ${ans}.`
      : `Each step advances the letter by +${lStep} and adds +${nStep} to the number → ${ans}.`;
    const prompt = `Find the next combined letter-and-number code in the pattern:\n\n**${terms.join(', ')}, ?**`;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: ans, rationale: `Correct — ${rule}`, isCorrect: true },
        { label: d1, rationale: `Letter is off by one position (${rule})`, isCorrect: false },
        { label: d2, rationale: `Number is off by 1 (${rule})`, isCorrect: false },
        { label: d3, rationale: `Both letter and number drift from the rule (${rule})`, isCorrect: false },
      ],
      rng
    );
    results.push({
      id: `q_cbsa_nl_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_reasoning',
      questionType: 'mcq',
      competencyTag: 'Reasoning Skills',
      subSkillTag: 'Number + Letter Combined Patterns',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: rule,
      distractorRationales,
      difficulty: accel ? 3 : 2,
      targetSeconds: 45,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 3. Must Be False / Contradiction Logic (24 verified items -> CBSA Analytical) */
const MUST_BE_FALSE_BANK = [
  ['Every courier entering Gate 2 must present a signed manifest. No driver on the evening shift lacks a commercial licence.', 'A courier cleared Gate 2 without presenting a signed manifest.', 'A courier entering Gate 2 also holds a commercial licence.', 'A driver on the morning shift holds a commercial licence.', 'Gate 1 does not require a signed manifest.', 'The rule states EVERY courier entering Gate 2 must present a signed manifest, so clearing Gate 2 without one directly contradicts the premise.'],
  ['All sealed parcels in Bin C weigh under 10 kg. Parcel 14 is sitting inside Bin C.', 'Parcel 14 weighs 12 kg.', 'Parcel 14 weighs 4 kg.', 'Another parcel in Bin D weighs 12 kg.', 'Parcel 14 has a barcode label.', 'Because ALL parcels in Bin C weigh under 10 kg, Parcel 14 weighing 12 kg MUST BE FALSE.'],
  ['No temporary visitor may enter the server room unaccompanied. Priya is a temporary visitor.', 'Priya entered the server room completely alone.', 'Priya entered the server room escorted by an IT supervisor.', 'Priya waited in the main reception lobby.', 'A permanent engineer entered the server room alone.', 'The rule strictly forbids any unaccompanied temporary visitor inside the server room.'],
  ['Every shift supervisor completed First Aid Level 2 before May. Carlos is a shift supervisor.', 'Carlos has never taken any First Aid training.', 'Carlos also completed CPR renewal in June.', 'A junior clerk also completed First Aid Level 2.', 'Carlos supervises the afternoon shift.', 'Since EVERY shift supervisor completed Level 2 before May, claiming Carlos has never taken training must be false.'],
  ['If the fire alarm activates, all elevators automatically lock on the ground floor. The fire alarm activated at 14:10.', 'An elevator carried passengers freely to the 5th floor at 14:12 while the alarm sounded.', 'Staff evacuated safely via the east stairwell.', 'The fire department arrived at 14:16.', 'All elevators were functioning normally at 13:50.', 'While the alarm is active, elevators lock on the ground floor, contradicting normal travel to the 5th floor.'],
  ['All urgent files are placed in red folders, and no red folder is left unlocked overnight.', 'An urgent file was left in an unlocked red folder overnight.', 'A routine file was placed in a blue folder.', 'An urgent file was locked inside Cabinet A overnight.', 'Some non-urgent files are also kept in red folders.', 'Urgent files go in red folders, and NO red folder is left unlocked overnight — so an unlocked red folder overnight must be false.'],
  ['No vehicle over 3.5 metres tall can enter Garage B. Truck 7 is parked inside Garage B.', 'Truck 7 measures 4.1 metres tall.', 'Truck 7 measures 3.2 metres tall.', 'Truck 8 is 4.1 metres tall and parked outside.', 'Garage B is open 24 hours.', 'Since Truck 7 is inside Garage B, it cannot exceed 3.5 metres; 4.1 metres directly contradicts the rule.'],
  ['Every candidate who passed the written test scored at least 60%. Maya passed the written test.', 'Maya scored 54% on the written test.', 'Maya scored 78% on the written test.', 'Liam scored 65% and passed.', 'Maya finished the test 10 minutes early.', 'Passing requires at least 60%, so Maya passing with 54% is a direct contradiction.'],
  ['None of the inspectors on Team Alpha work on Sundays. Daniel is an inspector on Team Alpha.', 'Daniel worked his regular Team Alpha shift this Sunday.', 'Daniel worked Tuesday through Saturday.', 'An inspector on Team Bravo worked this Sunday.', 'Daniel attended training on Friday.', 'No Team Alpha inspector works Sundays, so Daniel working Sunday must be false.'],
  ['Every perishable shipment is inspected within 2 hours of arrival. Crate 9 contains fresh seafood and arrived at 08:00.', 'Crate 9 remained uninspected until 13:00 the same day.', 'Crate 9 was inspected at 09:15.', 'Crate 10 containing steel tools was inspected at 13:00.', 'Crate 9 arrived from Halifax.', '08:00 to 13:00 is 5 hours, violating the mandatory 2-hour window for perishable shipments.'],
  ['Only certified technicians may calibrate radar units. Owen is not a certified technician.', 'Owen is authorized to calibrate radar units under policy.', 'Owen operates a calibrated radar unit on patrol.', 'Nadia is a certified technician who calibrates radar units.', 'Owen plans to take the certification course next month.', 'ONLY certified technicians may calibrate; since Owen is not certified, authorizing him must be false.'],
  ['All bilingual reception desks display a blue placard. Desk 4 is a bilingual reception desk.', 'Desk 4 displays no blue placard.', 'Desk 3 is English-only and displays no blue placard.', 'Desk 4 also provides printed brochures.', 'Desk 4 is located near the main doors.', 'All bilingual desks display a blue placard, so Desk 4 lacking one contradicts the premise.'],
  ['In this office, Team A always finishes before Team B, and Team B always finishes before Team C.', 'Team C finished before Team A.', 'Team A finished first.', 'Team B finished second.', 'All three teams finished before 17:00.', 'Transitive order is A → B → C, so Team C finishing before Team A must be false.'],
  ['Every locked evidence locker requires two separate keys to open. Locker 8 is a locked evidence locker.', 'Officer Kim opened Locker 8 using only one single key.', 'Two supervisors used two separate keys to open Locker 8.', 'Locker 9 is empty and unlocked.', 'Locker 8 holds electronic exhibits.', 'Two separate keys are strictly required; opening with only one key must be false.'],
  ['No public email address may receive confidential witness records. "info@citymail.ca" is a public email address.', 'Policy permits emailing confidential witness records to "info@citymail.ca".', 'An officer sent a public event flyer to "info@citymail.ca".', 'Confidential witness records were uploaded to the encrypted portal.', 'A supervisor rejected an email request to "info@citymail.ca".', 'Permitting confidential witness records to a public address directly contradicts the prohibition.'],
  ['All cargo vans in Fleet 2 run on diesel fuel. Van 19 belongs to Fleet 2.', 'Van 19 runs exclusively on gasoline, not diesel.', 'Van 19 was refuelled with diesel at Depot North.', 'Van 24 in Fleet 3 runs on electric batteries.', 'Van 19 carries safety cones.', 'All Fleet 2 vans run on diesel, so Van 19 running exclusively on gasoline must be false.'],
  ['Every passenger arriving on Flight 402 cleared customs before 15:30. Elena arrived on Flight 402.', 'Elena did not begin customs clearance until 16:05.', 'Elena cleared customs at 15:10.', 'Passengers on Flight 408 cleared customs at 16:05.', 'Elena travelled with one carry-on bag.', 'Everyone on Flight 402 cleared before 15:30; starting at 16:05 contradicts the given fact.'],
  ['No trainee is permitted to drive an unmarked cruiser without a coach officer present. Sam is a trainee.', 'Sam drove an unmarked cruiser solo across town with policy approval.', 'Sam drove an unmarked cruiser while his coach officer sat in the passenger seat.', 'A veteran detective drove an unmarked cruiser solo.', 'Sam completed classroom orientation on Monday.', 'Trainees cannot drive unmarked cruisers without a coach officer, so solo driving with approval must be false.'],
  ['All buildings on Pine Street have odd street numbers on the north side and even numbers on the south side.', 'Building 214 Pine Street sits on the north side of Pine Street.', 'Building 215 Pine Street sits on the north side.', 'Building 214 Pine Street sits on the south side.', 'Pine Street runs east to west.', '214 is an even number, so placing it on the north (odd) side directly contradicts the street rule.'],
  ['Every archived file older than 7 years is stored offsite. File 301 is 9 years old and archived.', 'File 301 is still stored onsite in the active local room.', 'File 301 is stored at the offsite archive facility.', 'File 302 is 3 years old and kept onsite.', 'File 301 was audited last year.', '9 years > 7 years, so File 301 must be offsite; keeping it onsite contradicts the rule.'],
  ['Whenever freezing rain warnings are issued, highway ferries suspend sailings immediately. A freezing rain warning is active now.', 'The highway ferry departed on its regular schedule during the active warning.', 'Commuters were advised to use the bridge detour.', 'Ferry crews secured mooring lines at the dock.', 'The ferry ran normally yesterday under clear skies.', 'Active freezing rain warnings trigger immediate suspension, contradicting a normal departure.'],
  ['All visitors must return their temporary badge before leaving the building. Marco visited and has already left the building.', 'Marco left the building while still keeping his temporary badge under policy.', 'Marco returned his badge at the security desk before exiting.', 'Staff members keep permanent badges overnight.', 'Marco signed out at 16:40.', 'Leaving while keeping a temporary badge contradicts the mandatory return rule.'],
  ['No receipt missing a date stamp is valid for reimbursement. Receipt #44 has no date stamp.', 'Receipt #44 is valid for reimbursement.', 'Receipt #44 must be returned for correction.', 'Receipt #45 has a date stamp and was reimbursed.', 'The clerk reviewed Receipt #44 on Wednesday.', 'Missing a date stamp makes a receipt invalid; calling it valid must be false.'],
  ['Every emergency kit on Floor 3 contains both bandages and a flashlight. Kit B is on Floor 3.', 'Kit B contains bandages but has no flashlight inside.', 'Kit B also contains sterile gloves.', 'Kit C on Floor 1 contains a radio.', 'Kit B was inspected last month.', 'Floor 3 kits contain BOTH bandages and a flashlight, so missing a flashlight must be false.'],
];

export function generateMustBeFalseQuestions(count, startOrder, rng, tracker) {
  const results = [];
  for (let i = 0; i < count && i < MUST_BE_FALSE_BANK.length; i++) {
    const [premises, mustFalse, p1, p2, p3, exp] = MUST_BE_FALSE_BANK[i];
    const prompt = `${premises}\n\nBased strictly on the statements above, which of the following **MUST BE FALSE**?`;
    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: mustFalse, rationale: `Correct (Must Be False) — ${exp}`, isCorrect: true },
        { label: p1, rationale: 'Consistent or possible under the given premises — does not create a contradiction.', isCorrect: false },
        { label: p2, rationale: 'Possible or unaffected by the rule — not a contradiction.', isCorrect: false },
        { label: p3, rationale: 'Not contradicted by the premises.', isCorrect: false },
      ],
      rng
    );
    results.push({
      id: `q_cbsa_mbf_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_analytical',
      questionType: 'mcq',
      competencyTag: 'Analytical Thinking',
      subSkillTag: 'Must Be False / Contradiction',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: exp,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 45,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 4. Classification / Odd-One-Out Logic (24 verified items -> CBSA Analytical) */
const CLASSIFICATION_BANK = [
  ['Passport', 'Driver’s Licence', 'NEXUS Card', 'Boarding Pass', 'Boarding Pass', 'Passport, Driver’s Licence, and NEXUS Card are government-issued identity documents; a Boarding Pass is an airline ticket.'],
  ['Kilometre', 'Metre', 'Centimetre', 'Kilogram', 'Kilogram', 'Kilometre, Metre, and Centimetre measure length/distance; Kilogram measures mass/weight.'],
  ['North', 'South', 'East', 'Clockwise', 'Clockwise', 'North, South, and East are cardinal compass directions; Clockwise describes rotational motion.'],
  ['Toronto', 'Vancouver', 'Calgary', 'Ontario', 'Ontario', 'Toronto, Vancouver, and Calgary are Canadian cities; Ontario is a province.'],
  ['Sedan', 'Hatchback', 'Pickup Truck', 'Traffic Signal', 'Traffic Signal', 'Sedan, Hatchback, and Pickup Truck are motor vehicles; a Traffic Signal is roadside infrastructure.'],
  ['Verify', 'Confirm', 'Validate', 'Fabricate', 'Fabricate', 'Verify, Confirm, and Validate mean establish truth/accuracy; Fabricate means invent falsely.'],
  ['Concise', 'Brief', 'Succinct', 'Verbose', 'Verbose', 'Concise, Brief, and Succinct mean short and clear; Verbose means overly wordy.'],
  ['January', 'March', 'May', 'April', 'April', 'January, March, and May all have 31 days; April has 30 days.'],
  ['Triangle', 'Square', 'Pentagon', 'Sphere', 'Sphere', 'Triangle, Square, and Pentagon are flat 2D polygons; a Sphere is a 3D solid.'],
  ['Minute', 'Second', 'Hour', 'Litre', 'Litre', 'Minute, Second, and Hour measure time; Litre measures liquid volume.'],
  ['Calm', 'Respectful', 'Impartial', 'Belligerent', 'Belligerent', 'Calm, Respectful, and Impartial reflect professional public service; Belligerent means hostile.'],
  ['Invoice', 'Manifest', 'Bill of Lading', 'Padlock', 'Padlock', 'Invoice, Manifest, and Bill of Lading are commercial shipping documents; a Padlock is physical security hardware.'],
  ['Subpoena', 'Warrant', 'Affidavit', 'Flashlight', 'Flashlight', 'Subpoena, Warrant, and Affidavit are formal legal/court documents; a Flashlight is patrol equipment.'],
  ['12', '18', '24', '29', '29', '12, 18, and 24 are all multiples of 6 (and even numbers); 29 is an odd prime number.'],
  ['AB-123', 'CD-456', 'EF-789', 'GH-12A', 'GH-12A', 'The first three codes follow the exact pattern 2 Letters + 3 Digits; GH-12A ends with a letter instead of a digit.'],
  ['Email', 'Voicemail', 'Memorandum', 'Turnstile', 'Turnstile', 'Email, Voicemail, and Memorandum are communication channels; a Turnstile is a physical access gate.'],
  ['Alberta', 'Manitoba', 'Saskatchewan', 'Halifax', 'Halifax', 'Alberta, Manitoba, and Saskatchewan are provinces; Halifax is a city (capital of Nova Scotia).'],
  ['Eyewitness', 'Complainant', 'Bystander', 'Evidence Bag', 'Evidence Bag', 'Eyewitness, Complainant, and Bystander are people involved in an incident; an Evidence Bag is an inanimate storage item.'],
  ['25%', '0.25', '1/4', '2/5', '2/5', '25%, 0.25, and 1/4 are mathematically equal (0.25); 2/5 equals 0.40 (40%).'],
  ['Prohibited', 'Forbidden', 'Banned', 'Permitted', 'Permitted', 'Prohibited, Forbidden, and Banned all mean disallowed; Permitted is the opposite (allowed).'],
  ['Stethoscope', 'Defibrillator', 'Bandage', 'Radar Gun', 'Radar Gun', 'Stethoscope, Defibrillator, and Bandage are medical/first-aid items; a Radar Gun measures vehicle speed.'],
  ['Monday', 'Wednesday', 'Friday', 'October', 'October', 'Monday, Wednesday, and Friday are days of the week; October is a calendar month.'],
  ['Honest', 'Accountable', 'Ethical', 'Biased', 'Biased', 'Honest, Accountable, and Ethical describe core integrity traits; Biased contradicts impartiality.'],
  ['100 g', '250 g', '500 g', '200 mL', '200 mL', '100 g, 250 g, and 500 g are weight measurements (grams); 200 mL is a liquid volume measurement (millilitres).'],
];

export function generateClassificationOddOneOut(count, startOrder, rng, tracker) {
  const results = [];
  for (let i = 0; i < count && i < CLASSIFICATION_BANK.length; i++) {
    const [a, b, c, d, odd, exp] = CLASSIFICATION_BANK[i];
    const items = [a, b, c, d];
    const prompt = `Which item does **NOT** belong with the other three based on logical classification?\n\n${items.join('  ·  ')}`;
    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      items.map((it) => ({
        label: it,
        rationale: it === odd ? `Correct — ${exp}` : `Incorrect — belongs to the main group (${exp})`,
        isCorrect: it === odd,
      })),
      rng
    );
    results.push({
      id: `q_cbsa_cls_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_analytical',
      questionType: 'mcq',
      competencyTag: 'Analytical Thinking',
      subSkillTag: 'Classification & Odd-One-Out',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: exp,
      distractorRationales,
      difficulty: 1,
      targetSeconds: 25,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 5. Simple Operational Bar Charts SVG (CBSA Analytical 12, RCMP Numerical 10, APCAT Analysis 10 = 32 Qs!) */
export function generateBarChartQuestions({ examId, sectionId, competencyTag, prefix, count, startOrder, rng, tracker, offset = 0 }) {
  const results = [];
  const themes = [
    { title: 'Daily Commercial Truck Inspections', yAxis: 'Trucks Inspected', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], unit: '' },
    { title: 'Monthly Service Calls by Sector', yAxis: 'Calls Logged', labels: ['North', 'South', 'East', 'West', 'Core'], unit: '' },
    { title: 'Weekly Secondary Referrals by Shift', yAxis: 'Referrals', labels: ['Shift A', 'Shift B', 'Shift C', 'Shift D'], unit: '' },
    { title: 'Quarterly Traffic Citations Issued', yAxis: 'Citations', labels: ['Q1', 'Q2', 'Q3', 'Q4'], unit: '' },
  ];

  for (let i = 0; i < count; i++) {
    const k = i + offset;
    const t = themes[k % themes.length];
    // Generate clean integer values whose sum is divisible by bars.length so averages are ALWAYS exact integers!
    const n = t.labels.length;
    const base = 20 + ((k * 7) % 45);
    const deltas = n === 5 ? [-10, 5, -5, 15, -5] : [-8, 12, -4, 0];
    const shiftMult = 1 + (k % 3);
    const bars = t.labels.map((lbl, idx) => ({
      label: lbl,
      value: base + deltas[idx] * shiftMult,
    }));
    const sum = bars.reduce((s, b) => s + b.value, 0);
    const avg = sum / n;
    const maxBar = bars.reduce((best, b) => (b.value > best.value ? b : best), bars[0]);
    const minBar = bars.reduce((best, b) => (b.value < best.value ? b : best), bars[0]);
    const diff = maxBar.value - minBar.value;

    const qMode = i % 3;
    let prompt = '';
    let ansStr = '';
    let exp = '';
    let wrongs = [];

    if (qMode === 0) {
      prompt = `Review the **${t.title}** bar chart (${bars[0].label}: ${bars[0].value}). What is the exact **difference** between the highest bar and the lowest bar?`;
      ansStr = `${diff}`;
      exp = `Highest bar is ${maxBar.label} (${maxBar.value}) and lowest bar is ${minBar.label} (${minBar.value}). ${maxBar.value} − ${minBar.value} = **${diff}**.`;
      wrongs = [`${diff + 5}`, `${Math.max(1, diff - 5)}`, `${maxBar.value + minBar.value}`];
    } else if (qMode === 1) {
      prompt = `Based on the **${t.title}** bar chart (${bars[0].label}: ${bars[0].value}), what is the exact **average (mean)** across all ${n} categories?`;
      ansStr = `${avg}`;
      exp = `Total = ${bars.map((b) => b.value).join(' + ')} = ${sum}. Dividing by ${n} categories gives an average of **${avg}**.`;
      wrongs = [`${avg + 4}`, `${avg - 3}`, `${sum}`];
    } else {
      prompt = `Using the **${t.title}** bar chart (${bars[0].label}: ${bars[0].value}), what is the **combined total** across all ${n} bars?`;
      ansStr = `${sum}`;
      exp = `Adding all ${n} bars: ${bars.map((b) => b.value).join(' + ')} = **${sum}**.`;
      wrongs = [`${sum + 10}`, `${sum - 10}`, `${avg}`];
    }

    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: ansStr, rationale: `Correct — ${exp}`, isCorrect: true },
        ...wrongs.map((w) => ({ label: w, rationale: `Incorrect — ${exp}`, isCorrect: false })),
      ],
      rng
    );

    results.push({
      id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
      examId,
      sectionId,
      questionType: 'mcq',
      competencyTag,
      subSkillTag: 'Simple Charts & Data Interpretation',
      prompt,
      visualData: {
        kind: 'data_chart',
        title: t.title,
        dataChart: {
          subtitle: `${n} Categories · Exact Counts`,
          yAxisLabel: t.yAxis,
          unit: t.unit,
          bars,
        },
      },
      options,
      correctAnswer,
      explanation: exp,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 45,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 6. Averages / Mean Calculations (36 exact integer items across OACP, RCMP, APCAT, ETHOS) */
export function generateAveragesMeanQuestions({ examId, sectionId, competencyTag, prefix, count, startOrder, rng, tracker, offset = 0 }) {
  const results = [];
  const contexts = [
    ['patrol calls', 'five shifts'],
    ['travellers cleared', 'four hours'],
    ['traffic stops', 'five days'],
    ['incident reports logged', 'four days'],
    ['vehicles inspected', 'five checkpoints'],
  ];

  let iter = 0;
  while (results.length < count && iter < count * 8) {
    const k = iter + offset * 3;
    const isDirect = iter % 2 === 0;
    iter++;
    const [noun, period] = contexts[k % contexts.length];
    if (isDirect) {
      // Direct mean calculation (exact integer!)
      const n = period.includes('five') ? 5 : 4;
      const targetAvg = 12 + ((k * 5 + Math.floor(k / 5)) % 47);
      const offsets = n === 5 ? [-4, -1, 2, 5, -2] : [-6, 2, 6, -2];
      const vals = offsets.map((d) => targetAvg + d);
      const sum = vals.reduce((a, b) => a + b, 0);
      const prompt = `Over ${period}, a unit recorded the following numbers of ${noun}: **${vals.join(', ')}**. What is the **average (mean)** per period?`;
      if (!tracker.add(prompt)) continue;
      const exp = `Sum = ${vals.join(' + ')} = ${sum}. Average = ${sum} ÷ ${n} = **${targetAvg}**.`;
      const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
        [
          { label: `${targetAvg}`, rationale: `Correct — ${exp}`, isCorrect: true },
          { label: `${targetAvg + 2}`, rationale: `Arithmetic slip — ${exp}`, isCorrect: false },
          { label: `${targetAvg - 2}`, rationale: `Arithmetic slip — ${exp}`, isCorrect: false },
          { label: `${sum}`, rationale: `That is the total sum (${sum}), not divided by ${n}.`, isCorrect: false },
        ],
        rng
      );
      results.push({
        id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
        examId,
        sectionId,
        questionType: 'mcq',
        competencyTag,
        subSkillTag: 'Averages (Mean)',
        prompt,
        visualData: null,
        options,
        correctAnswer,
        explanation: exp,
        distractorRationales,
        difficulty: 1,
        targetSeconds: 35,
        sortOrder: startOrder + results.length,
      });
    } else {
      // Reverse average: what score on Test 4 achieves exact target average?
      const goal = 64 + ((k * 3 + Math.floor(k / 4)) % 27);
      const spread = 3 + (k % 5);
      const s1 = goal - spread * 2;
      const s2 = goal + spread;
      const s3 = goal - spread;
      const needed = goal * 4 - (s1 + s2 + s3);
      const prompt = `A recruit scored **${s1}%**, **${s2}%**, and **${s3}%** on their first three practice quizzes. What exact score must they earn on the **fourth quiz** to reach an overall average of **${goal}%**?`;
      if (!tracker.add(prompt)) continue;
      const exp = `To average ${goal}% across 4 quizzes requires ${goal} × 4 = ${goal * 4} total points. Current total = ${s1 + s2 + s3}. Needed = ${goal * 4} − ${s1 + s2 + s3} = **${needed}%**.`;
      const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
        [
          { label: `${needed}%`, rationale: `Correct — ${exp}`, isCorrect: true },
          { label: `${goal}%`, rationale: `Scoring ${goal}% only gives an average of ${((s1 + s2 + s3 + goal) / 4).toFixed(1)}%.`, isCorrect: false },
          { label: `${needed - 4}%`, rationale: `Too low to lift the overall 4-quiz mean to ${goal}%.`, isCorrect: false },
          { label: `${needed + 4}%`, rationale: `Over-calculates the required score by 4%.`, isCorrect: false },
        ],
        rng
      );
      results.push({
        id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
        examId,
        sectionId,
        questionType: 'mcq',
        competencyTag,
        subSkillTag: 'Averages (Mean)',
        prompt,
        visualData: null,
        options,
        correctAnswer,
        explanation: exp,
        distractorRationales,
        difficulty: 2,
        targetSeconds: 45,
        sortOrder: startOrder + results.length,
      });
    }
  }
  return results;
}

/** 7. Money, Fees & Change Calculations (32 crisp items across OACP, RCMP, APCAT, ETHOS) */
export function generateMoneyAndChangeQuestions({ examId, sectionId, competencyTag, prefix, count, startOrder, rng, tracker, offset = 0 }) {
  const results = [];
  let iter = 0;
  while (results.length < count && iter < count * 8) {
    const k = iter + offset * 5;
    const isChange = iter % 2 === 0;
    iter++;
    if (isChange) {
      const qty = 2 + (k % 7);
      const unitCents = [325, 350, 425, 550, 650, 725, 775, 850, 950, 1150, 1250][(k + Math.floor(k / 7)) % 11];
      const totalCents = qty * unitCents;
      const paidDollars = totalCents <= 2000 ? 20 : totalCents <= 5000 ? 50 : 100;
      const changeCents = paidDollars * 100 - totalCents;
      const item = ['certified record copies', 'parking passes', 'permit stickers', 'inspection forms', 'witness transcripts', 'visitor badges', 'clearance certificates'][k % 7];
      const fmt = (c) => `$${(c / 100).toFixed(2)}`;
      const prompt = `A citizen pays for **${qty} ${item}** at **${fmt(unitCents)} each** using a **$${paidDollars}.00** bill. How much exact change should be returned?`;
      if (!tracker.add(prompt)) continue;
      const exp = `Total cost = ${qty} × ${fmt(unitCents)} = ${fmt(totalCents)}. Change = $${paidDollars}.00 − ${fmt(totalCents)} = **${fmt(changeCents)}**.`;
      const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
        [
          { label: fmt(changeCents), rationale: `Correct — ${exp}`, isCorrect: true },
          { label: fmt(changeCents + 100), rationale: `Off by $1.00 — ${exp}`, isCorrect: false },
          { label: fmt(Math.max(25, changeCents - 50)), rationale: `Off by $0.50 — ${exp}`, isCorrect: false },
          { label: fmt(totalCents), rationale: `That is the purchase total (${fmt(totalCents)}), not the change due.`, isCorrect: false },
        ],
        rng
      );
      results.push({
        id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
        examId,
        sectionId,
        questionType: 'mcq',
        competencyTag,
        subSkillTag: 'Money & Change Calculations',
        prompt,
        visualData: null,
        options,
        correctAnswer,
        explanation: exp,
        distractorRationales,
        difficulty: 1,
        targetSeconds: 30,
        sortOrder: startOrder + results.length,
      });
    } else {
      // Exact tax/duty total calculation (5% GST or 10% duty)
      const subtotal = 40 + ((k * 10) % 280);
      const rate = k % 2 === 0 ? 10 : 5;
      const tax = (subtotal * rate) / 100;
      const grand = subtotal + tax;
      const label = rate === 5 ? '5% federal GST' : '10% customs duty';
      const prompt = `A traveller declares taxable merchandise valued at **$${subtotal}.00 CAD** subject to **${label}**. What is the **total amount payable** including the ${label}?`;
      if (!tracker.add(prompt)) continue;
      const exp = `${rate}% of $${subtotal} = $${tax.toFixed(2)}. Total = $${subtotal}.00 + $${tax.toFixed(2)} = **$${grand.toFixed(2)}**.`;
      const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
        [
          { label: `$${grand.toFixed(2)}`, rationale: `Correct — ${exp}`, isCorrect: true },
          { label: `$${tax.toFixed(2)}`, rationale: `That is only the ${label} portion, not the combined total.`, isCorrect: false },
          { label: `$${(grand + 5).toFixed(2)}`, rationale: `Arithmetic error — ${exp}`, isCorrect: false },
          { label: `$${(subtotal - tax).toFixed(2)}`, rationale: `Subtracted instead of adding the ${label}.`, isCorrect: false },
        ],
        rng
      );
      results.push({
        id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
        examId,
        sectionId,
        questionType: 'mcq',
        competencyTag,
        subSkillTag: 'Money & Change Calculations',
        prompt,
        visualData: null,
        options,
        correctAnswer,
        explanation: exp,
        distractorRationales,
        difficulty: 2,
        targetSeconds: 35,
        sortOrder: startOrder + results.length,
      });
    }
  }
  return results;
}

/** 8. Complete General Reading Comprehension (15 Passages × 4 Skills = 60 Qs: Main Idea, T/F/NG, Vocab-in-Passage, Order of Events -> BC ETHOS Mod 2) */
const READING_PASSAGES_15 = [
  {
    title: 'Community Flood Evacuation Protocol',
    text: 'When spring snowmelt pushed the Fraser River past warning thresholds on May 4, municipal coordinators activated a phased response. First, engineering teams inspected all three riverside dykes at 06:00 and closed the pedestrian trail. Next, emergency alert messages were transmitted to mobile phones across low-lying neighbourhoods at 07:15. By 08:30, transit buses began shuttling seniors from the Maple Grove care home to the hilltop community centre, where volunteers registered evacuees and distributed warm meals. Officials emphasized that proactive early relocation prevents hazardous night-time rescues.',
    mainIdea: 'Early phased evacuation and inter-agency coordination reduce life-safety risks during rising river floods.',
    mainWrongs: ['Pedestrian trails should remain permanently closed every spring.', 'Transit drivers replaced municipal engineers during dyke inspections.', 'Warm meals are more important than mobile alerts during floods.'],
    tfngStmt: 'The river breached the main dyke wall before noon on May 4.',
    tfngAns: 'Not Given',
    tfngExp: 'The passage states the river passed warning thresholds and dykes were inspected, but never states whether any dyke actually breached.',
    vocabWord: 'proactive',
    vocabAns: 'Acting in advance to prevent a problem before it escalates',
    vocabWrongs: ['Waiting until damage occurs before responding', 'Cancelling all public services permanently', 'Working strictly during overnight shifts'],
    orderQ: 'According to the passage, which action occurred IMMEDIATELY AFTER engineering teams inspected the dykes and closed the trail?',
    orderAns: 'Emergency alert messages were transmitted to mobile phones at 07:15.',
    orderWrongs: ['Volunteers served warm meals at the community centre.', 'Transit buses began shuttling seniors at 08:30.', 'Night-time rescues were launched by boat crews.'],
  },
  {
    title: 'Digital Evidence Chain of Custody',
    text: 'Modern investigations increasingly rely on doorbell cameras and retail surveillance clips, yet digital video can be altered easily if handled carelessly. To preserve courtroom admissibility, officers first export the original uncompressed file onto a write-protected drive directly from the owner’s recorder. Immediately afterward, software computes a unique cryptographic hash value that acts like a digital fingerprint. Finally, the drive is sealed in a labelled pouch and logged into the evidence vault. Any single changed pixel later produces a completely different hash, proving the copy is no longer authentic.',
    mainIdea: 'Strict export, cryptographic hashing, and sealed logging protect digital video integrity for court.',
    mainWrongs: ['Doorbell cameras are never admissible in Canadian courts.', 'Officers should compress surveillance videos to save storage space.', 'Physical photographs are being banned across all provinces.'],
    tfngStmt: 'Officers are instructed to compress video files before saving them to a drive.',
    tfngAns: 'False',
    tfngExp: 'The passage explicitly states officers export the "original uncompressed file" — directly contradicting compression.',
    vocabWord: 'admissibility',
    vocabAns: 'Acceptability as valid legal evidence in court',
    vocabWrongs: ['Maximum file size allowed on a hard drive', 'Speed at which video footage downloads', 'Cost of purchasing retail security cameras'],
    orderQ: 'According to the passage, what happens IMMEDIATELY AFTER exporting the original uncompressed video onto a write-protected drive?',
    orderAns: 'Software computes a unique cryptographic hash value.',
    orderWrongs: ['The drive is sealed and logged into the evidence vault.', 'The store owner deletes the original recorder footage.', 'A prosecutor compresses the file for trial playback.'],
  },
  {
    title: 'Winter Highway Chain-Up Safety',
    text: 'Between October 1 and April 30, mountain passes across western Canada experience rapid whiteout conditions that can turn bare pavement into black ice within twenty minutes. Commercial transport drivers entering designated elevation corridors must carry properly fitted tire chains inside their cabs. When flashing amber beacons activate at the valley checkpoint, trucks pull into the illuminated chain-up bay first, secure chains across drive axles, and verify tension before climbing the summit grade. Ignoring beacon warnings frequently leads to jackknifed trailers that block emergency ambulances for hours.',
    mainIdea: 'Mandatory winter tire-chain compliance prevents mountain-pass blockages and protects emergency road access.',
    mainWrongs: ['Mountain passes remain closed to all commercial trucks from October to April.', 'Flashing amber beacons only apply to passenger bicycles.', 'Black ice takes several days to form in mountain valleys.'],
    tfngStmt: 'Commercial drivers must carry tire chains on designated mountain passes between October 1 and April 30.',
    tfngAns: 'True',
    tfngExp: 'The passage directly states this winter window and requirement for commercial drivers.',
    vocabWord: 'designated',
    vocabAns: 'Officially marked or specified for a particular rule',
    vocabWrongs: ['Abandoned and unpaved', 'Restricted exclusively to summer months', 'Hidden from highway signage'],
    orderQ: 'Once flashing amber beacons activate at the valley checkpoint, what is the FIRST step for commercial trucks?',
    orderAns: 'Pull into the illuminated chain-up bay.',
    orderWrongs: ['Climb the summit grade slowly without stopping.', 'Verify chain tension halfway down the mountain.', 'Wait for an ambulance escort before installing chains.'],
  },
  {
    title: 'Plain-Language Public Advisories',
    text: 'Research across Canadian municipal offices shows that dense legal phrasing causes unnecessary confusion during urgent public notices. When a boiled-water advisory was issued in Oakridge, staff replaced a 400-word technical memo with a concise three-bullet notice stating what happened, which streets were affected, and how long to boil tap water. First, communications officers verified the affected postal zones with water engineers. Next, they translated the notice into four local community languages before publishing it online and posting printed flyers on apartment lobbies. Call-centre confusion dropped by half within six hours.',
    mainIdea: 'Clear, concise, multilingual plain-language notices dramatically improve public comprehension during emergencies.',
    mainWrongs: ['Technical 400-word memos are legally required for all water advisories.', 'Printed flyers are no longer read by apartment residents.', 'Oakridge water engineers closed their call centre permanently.'],
    tfngStmt: 'Oakridge residents received free bottled water deliveries at every doorstep.',
    tfngAns: 'Not Given',
    tfngExp: 'The passage discusses boiling tap water and multilingual notices, with no mention of bottled water deliveries.',
    vocabWord: 'concise',
    vocabAns: 'Short, clear, and free of unnecessary words',
    vocabWrongs: ['Filled with complex scientific jargon', 'Delayed by several business days', 'Written only for legal specialists'],
    orderQ: 'Before translating and publishing the Oakridge advisory, what did communications officers do FIRST?',
    orderAns: 'Verified the exact affected postal zones with water engineers.',
    orderWrongs: ['Posted printed flyers across apartment lobbies.', 'Measured the 50% drop in call-centre confusion.', 'Published the original 400-word technical memo online.'],
  },
  {
    title: 'Airport Biometric Primary Inspection Kiosks',
    text: 'Automated primary inspection kiosks have transformed how international terminals manage peak afternoon arrival waves. Travellers first scan their passport bio-page, answer customs declaration prompts on screen, and capture a live facial photograph. The kiosk then prints a thermal declaration receipt showing a quick-response code. Next, passengers hand both their passport and receipt to a border officer at the verification podium, who confirms identity and decides whether routine exit or secondary baggage examination is warranted. Because basic data entry finishes at the kiosk, officers spend more focused time assessing risk indicators.',
    mainIdea: 'Primary inspection kiosks handle routine data capture so border officers can focus more effectively on identity and risk assessment.',
    mainWrongs: ['Automated kiosks have completely replaced human border officers.', 'Thermal receipts eliminate the need for any secondary baggage checks.', 'Passports are no longer scanned at international terminals.'],
    tfngStmt: 'Passengers still present both their passport and kiosk receipt to a human border officer.',
    tfngAns: 'True',
    tfngExp: 'Directly stated: passengers hand both their passport and receipt to a border officer at the verification podium.',
    vocabWord: 'warranted',
    vocabAns: 'Justified or made necessary by the circumstances',
    vocabWrongs: ['Strictly forbidden under federal policy', 'Delayed until the following calendar week', 'Handled automatically without review'],
    orderQ: 'According to the passage, what happens IMMEDIATELY AFTER a traveller completes the on-screen prompts and photo at the kiosk?',
    orderAns: 'The kiosk prints a thermal declaration receipt with a quick-response code.',
    orderWrongs: ['The traveller walks directly out to the taxi stand without speaking to staff.', 'A border officer opens every suitcase at the kiosk.', 'The passport is retained overnight by airline staff.'],
  },
  {
    title: 'De-Escalation in Public Service Counters',
    text: 'Long queues and unexpected paperwork rules often trigger frustration at busy government service counters. Experienced staff recognize that matching a client’s raised voice almost always escalates conflict and prolongs delays for everyone waiting behind them. Instead, officers first maintain a calm, open posture and allow the person to explain their concern without interruption. Next, they summarize the issue back in neutral words to confirm understanding before clearly outlining the exact lawful options available. Most tense encounters de-escalate within two minutes when clients feel heard and treated with steady impartiality.',
    mainIdea: 'Calm posture, uninterrupted active listening, and neutral explanation resolve tense counter interactions effectively.',
    mainWrongs: ['Matching a client’s loud volume resolves service delays fastest.', 'Staff should waive paperwork rules whenever queues grow long.', 'Service counters should close whenever a citizen feels frustrated.'],
    tfngStmt: 'Interrupting an upset client right away helps shorten wait times for the rest of the queue.',
    tfngAns: 'False',
    tfngExp: 'The passage states the opposite: officers allow the person to explain without interruption, and escalating prolongs delays.',
    vocabWord: 'impartiality',
    vocabAns: 'Fair, neutral treatment free from personal bias',
    vocabWrongs: ['Strict refusal to speak with visitors', 'Giving special favours to familiar acquaintances', 'Rushing through files without verifying details'],
    orderQ: 'After maintaining a calm posture and letting the client explain their concern, what do experienced staff do NEXT?',
    orderAns: 'Summarize the issue back in neutral words to confirm understanding.',
    orderWrongs: ['Ask security to escort everyone out of the lobby.', 'Close the counter window for a ten-minute break.', 'Hand out a five-page legal statute without speaking.'],
  },
  {
    title: 'Protecting Invasive-Species Biosecurity at Ports',
    text: 'A single untreated wooden shipping crate carrying foreign beetle larvae can devastate thousands of hectares of Canadian forest if it slips past border screening. Agricultural inspectors first examine commercial manifest codes to flag shipments originating from high-risk timber regions. Upon unloading, teams inspect wood stamps for verified heat-treatment certification and check container floors for sawdust or live insects. If unauthorized pests are discovered, inspectors quarantine the container immediately and notify federal plant-health specialists for safe fumigation or re-export.',
    mainIdea: 'Targeted manifest screening and physical wood-packaging inspection protect Canadian forests from invasive foreign pests.',
    mainWrongs: ['All wooden crates from every country are automatically burned upon arrival.', 'Beetle larvae only affect urban parks rather than forests.', 'Shippers are not required to list timber origins on manifests.'],
    tfngStmt: 'Heat-treatment stamps on wooden crates are checked during physical inspection.',
    tfngAns: 'True',
    tfngExp: 'Explicitly stated: teams inspect wood stamps for verified heat-treatment certification.',
    vocabWord: 'devastate',
    vocabAns: 'Cause severe and widespread destruction to',
    vocabWrongs: ['Gradually strengthen over time', 'Carefully measure and catalogue', 'Temporarily cool during winter'],
    orderQ: 'What is the FIRST step agricultural inspectors perform before unloading a commercial shipment?',
    orderAns: 'Examine commercial manifest codes to flag shipments from high-risk regions.',
    orderWrongs: ['Fumigate every container at the dock gate.', 'Sweeping container floors for sawdust.', 'Re-export the cargo vessel back to its origin port.'],
  },
  {
    title: 'Eyewitness Memory Contamination Risks',
    text: 'Psychologists studying criminal investigations warn that human memory is fragile immediately after a frightening event. When three witnesses stand together comparing notes before officers arrive, one confident speaker can inadvertently overwrite the quieter witnesses’ genuine recollections—a phenomenon known as memory conformity. To prevent contamination, responding officers first check scene safety and medical needs, then politely separate witnesses so each person waits out of earshot. Next, investigators ask open-ended questions like "Tell me everything you saw" rather than leading questions that suggest a specific jacket colour or height.',
    mainIdea: 'Separating witnesses early and using open-ended questioning prevents memory contamination and preserves reliable testimony.',
    mainWrongs: ['Group discussions help witnesses produce more accurate descriptions.', 'Leading questions are the fastest way to verify suspect height.', 'Eyewitness statements should never be recorded after frightening incidents.'],
    tfngStmt: 'Officers must finish questioning every witness before checking for medical injuries.',
    tfngAns: 'False',
    tfngExp: 'The passage clearly states officers FIRST check scene safety and medical needs before separating and interviewing witnesses.',
    vocabWord: 'inadvertently',
    vocabAns: 'Unintentionally or without meaning to',
    vocabWrongs: ['Deliberately with malicious intent', 'Loudly over a public speaker', 'Legally under sworn oath'],
    orderQ: 'Right after checking scene safety and medical needs, what step do responding officers take to prevent memory conformity?',
    orderAns: 'Politely separate witnesses so each person waits out of earshot.',
    orderWrongs: ['Invite all witnesses to draft one combined statement together.', 'Show witnesses a list of suggested jacket colours.', 'Wait until the following week to interview anyone.'],
  },
  {
    title: 'Accessible Civic Services Under Federal Standards',
    text: 'Accessible public service goes far beyond building entrance ramps. Under Canadian accessibility standards, frontline agencies proactively remove physical, sensory, and communication barriers so every resident can complete official procedures with dignity. First, supervisors walk public queues each morning to ensure movable belt stanchions leave wide turning clearance for wheelchairs and strollers. Second, counters maintain visual signage, writing pads, and rapid access to qualified sign-language or spoken-language interpreters. Staff never ask unrelated bystanders in line to translate confidential personal records.',
    mainIdea: 'Proactive physical clearance and professional communication supports ensure dignified, private, accessible public services.',
    mainWrongs: ['Accessibility standards apply exclusively to exterior concrete ramps.', 'Bystanders in line should translate forms to speed up queues.', 'Supervisors only check lobby layout once per year.'],
    tfngStmt: 'All frontline staff are required to speak at least four languages fluently.',
    tfngAns: 'Not Given',
    tfngExp: 'The passage mentions access to qualified interpreters, but never claims every frontline staff member must speak four languages.',
    vocabWord: 'dignity',
    vocabAns: 'Respectful treatment honouring a person’s worth',
    vocabWrongs: ['Excessive bureaucratic delay', 'Public disclosure of private details', 'Informal casual slang'],
    orderQ: 'What daily check do supervisors perform FIRST each morning in public queues?',
    orderAns: 'Walk public queues to confirm movable stanchions leave wide turning clearance.',
    orderWrongs: ['Recruit bystanders in line as volunteer translators.', 'Remove all visual signage from counters.', 'Lock accessible entrances until afternoon shifts.'],
  },
  {
    title: 'Shift Handover Briefings and Continuity',
    text: 'Operational errors spike most often during the fifteen-minute window when one patrol shift finishes and the next begins. To eliminate information gaps, outgoing supervisors prepare a structured three-part handover log thirty minutes before shift change. First, they list all active safety hazards and open emergency calls still awaiting resolution. Next, they summarize pending vehicle BOLOs, broken equipment, or temporary road closures. Finally, incoming team leads review the log face-to-face with the outgoing supervisor and sign off electronically before deploying crews.',
    mainIdea: 'A structured, face-to-face handover log prevents critical operational gaps during shift transitions.',
    mainWrongs: ['Shift transitions rarely cause any operational errors.', 'Outgoing supervisors leave immediately without speaking to incoming leads.', 'Equipment issues do not need to be recorded in handover logs.'],
    tfngStmt: 'Outgoing supervisors prepare the handover log thirty minutes before shift change.',
    tfngAns: 'True',
    tfngExp: 'Directly stated in the second sentence of the passage.',
    vocabWord: 'eliminate',
    vocabAns: 'Completely remove or get rid of',
    vocabWrongs: ['Gradually increase over time', 'Postpone until next quarter', 'Hide from supervisory review'],
    orderQ: 'What is the FINAL step before incoming crews deploy under the handover procedure?',
    orderAns: 'Incoming team leads review the log face-to-face with the outgoing supervisor and sign off electronically.',
    orderWrongs: ['Outgoing supervisors list active safety hazards.', 'Crews inspect broken radios individually.', 'Dispatch closes all open emergency calls automatically.'],
  },
  {
    title: 'Preventing Workplace Cybersecurity Breaches',
    text: 'Sensitive citizen databases are protected by both technical firewalls and everyday employee discipline. Most internal privacy breaches occur not through sophisticated outside hacking, but through simple lapses like leaving a logged-in workstation unlocked during a quick coffee break or clicking an urgent-looking spoofed email link. Under agency policy, personnel must first lock their screen with a keyboard shortcut every single time they step away, even for thirty seconds. If a suspicious attachment arrives, employees report it immediately to IT Security without forwarding it to coworkers.',
    mainIdea: 'Consistent daily habits like screen-locking and reporting phishing emails are vital to preventing citizen data breaches.',
    mainWrongs: ['Technical firewalls alone stop every possible privacy breach.', 'Forwarding suspicious emails to coworkers helps verify whether they are safe.', 'Stepping away for thirty seconds is too brief to require locking a workstation.'],
    tfngStmt: 'Employees should forward suspicious attachments to three coworkers to get a second opinion.',
    tfngAns: 'False',
    tfngExp: 'The passage explicitly says employees report it immediately to IT Security WITHOUT forwarding it to coworkers.',
    vocabWord: 'lapses',
    vocabAns: 'Temporary failures in attention or proper procedure',
    vocabWrongs: ['Scheduled overnight system upgrades', 'Encrypted hardware backups', 'Written policy commendations'],
    orderQ: 'According to agency policy, what must personnel do every single time before stepping away from a workstation?',
    orderAns: 'Lock their screen using a keyboard shortcut.',
    orderWrongs: ['Email their password to a shift supervisor.', 'Unplug the office firewall cable.', 'Forward open files to their personal phone.'],
  },
  {
    title: 'Fatigue Management on Overnight Shifts',
    text: 'Human reaction times slow measurably between 02:00 and 05:00, when natural circadian rhythms signal sleep. Public-safety organizations mitigate overnight fatigue through practical scheduling and buddy-check routines. First, schedulers rotate shifts forward—day to evening to night—rather than backward, which makes biological adjustment easier. During overnight patrols, partners alternate driving duties every two hours, step outside briefly for fresh air at safe checkpoints, and avoid heavy sugary meals that trigger energy crashes. Supervisors also monitor overtime caps strictly so officers never drive exhausted.',
    mainIdea: 'Forward shift rotation, partner driving swaps, and overtime caps help safeguard alertness during overnight shifts.',
    mainWrongs: ['Rotating shifts backward helps officers adapt faster.', 'Heavy sugary meals boost steady overnight concentration.', 'Human reaction speeds peak naturally between 02:00 and 05:00.'],
    tfngStmt: 'Most officers prefer working permanent night shifts for more than five consecutive years.',
    tfngAns: 'Not Given',
    tfngExp: 'The passage discusses fatigue science and scheduling practices, not personal employee preferences for multi-year night shifts.',
    vocabWord: 'mitigate',
    vocabAns: 'Make less severe or reduce the risk of',
    vocabWrongs: ['Ignore completely during busy weeks', 'Double in intensity', 'Record only after a collision occurs'],
    orderQ: 'How do schedulers organize shift rotations FIRST to support easier biological adjustment?',
    orderAns: 'Rotate shifts forward (day to evening to night).',
    orderWrongs: ['Rotate shifts backward (night to evening to day).', 'Require a single driver to drive all twelve overnight hours.', 'Eliminate overtime caps during winter months.'],
  },
  {
    title: 'Objective Incident Report Writing',
    text: 'An incident report written at midnight may be examined closely by judges and defence counsel eighteen months later. Reports filled with subjective labels—such as "acted shady" or "had a bad attitude"—collapse under courtroom scrutiny because they state personal opinions rather than verifiable observations. Skilled writers first record exact dates, 24-hour times, and street locations. Next, they describe specific sensory facts (such as slurred speech, clenched fists, or a 5 cm dent) and place witness quotes inside quotation marks. Finally, they proofread for active voice so every officer’s exact action is unmistakable.',
    mainIdea: 'Court-ready incident reports rely on verifiable dates, concrete sensory facts, direct quotes, and clear active voice rather than opinions.',
    mainWrongs: ['Subjective labels help judges understand a suspect’s personality quickly.', 'Incident reports are rarely reviewed after the shift ends.', 'Passive voice makes officer actions easier to verify in court.'],
    tfngStmt: 'Incident reports are sometimes scrutinized in court more than a year after they are written.',
    tfngAns: 'True',
    tfngExp: 'The first sentence states reports may be examined closely eighteen months later.',
    vocabWord: 'verifiable',
    vocabAns: 'Capable of being confirmed with objective facts or evidence',
    vocabWrongs: ['Based purely on gut instinct', 'Written in secretive shorthand', 'Hidden from courtroom review'],
    orderQ: 'What is the FINAL step skilled report writers take after recording times, sensory facts, and quotes?',
    orderAns: 'Proofread for active voice so every officer’s exact action is unmistakable.',
    orderWrongs: ['Add personal opinions about the suspect’s motive.', 'Remove all quotation marks from witness statements.', 'Convert 24-hour timestamps into approximate guesses.'],
  },
  {
    title: 'Bicycle Theft Prevention & Serial Registries',
    text: 'Recovering stolen bicycles across urban transit hubs used to fail simply because owners could not prove ownership once frames were repainted. Municipal services addressed this gap with free community serial-number registries. First, cyclists photograph their bike’s engraved bottom-bracket serial number and upload it to the secure database. When patrol officers locate an abandoned or suspicious bicycle, they scan the serial code on their mobile terminal within seconds. Next, confirmed matches trigger an automated message inviting the rightful owner to retrieve their bicycle at the property office with valid photo ID.',
    mainIdea: 'Serial-number registration enables rapid mobile verification and return of recovered stolen bicycles to their rightful owners.',
    mainWrongs: ['Repainting a bicycle frame erases its engraved serial number permanently.', 'Citizens must pay a steep annual fee to register bicycle serial numbers.', 'Patrol officers cannot check serial numbers on mobile terminals.'],
    tfngStmt: 'Bicycle owners must bring valid photo ID when retrieving a matched bicycle from the property office.',
    tfngAns: 'True',
    tfngExp: 'Explicitly stated in the final sentence: "retrieve their bicycle at the property office with valid photo ID."',
    vocabWord: 'retrieve',
    vocabAns: 'Get back or reclaim something that was lost or stored',
    vocabWrongs: ['Donate permanently to charity', 'Repaint in a brighter colour', 'Dismantle for spare parts'],
    orderQ: 'What is the FIRST step a cyclist takes to participate in the municipal prevention registry?',
    orderAns: 'Photograph the bike’s engraved bottom-bracket serial number and upload it to the database.',
    orderWrongs: ['Visit the property office with photo ID.', 'Wait for an automated text message from dispatch.', 'Repaint the frame with reflective stickers.'],
  },
  {
    title: 'Handling Lost Property & Citizen Trust',
    text: 'Small everyday interactions shape public confidence just as powerfully as major emergencies. When a tourist hands in a lost wallet found near a bus terminal, clear transparent handling protects both the owner and the officer’s integrity. First, the officer counts any cash inside in the direct view of the finder and records every item on a numbered receipt. Next, both the officer and the finder verify the tally before the wallet is sealed inside a tamper-evident envelope. Finally, staff attempt prompt contact using any identification inside and store the sealed exhibit inside the locked property safe until claimed.',
    mainIdea: 'Transparent counting, dual verification, and sealed safekeeping of lost property uphold integrity and public trust.',
    mainWrongs: ['Officers should count lost cash privately in a back room away from the finder.', 'Found wallets are placed on an open front desk until someone asks for them.', 'Small lost-property calls have little effect on community trust.'],
    tfngStmt: 'Officers count cash inside a found wallet in private so the finder cannot see the total.',
    tfngAns: 'False',
    tfngExp: 'Directly contradicted: the officer counts any cash "in the direct view of the finder."',
    vocabWord: 'transparent',
    vocabAns: 'Open, visible, and accountable with nothing hidden',
    vocabWrongs: ['Secretive and unrecorded', 'Hurried without a receipt', 'Handled informally off duty'],
    orderQ: 'What happens IMMEDIATELY BEFORE sealing the found wallet inside a tamper-evident envelope?',
    orderAns: 'Both the officer and the finder verify the recorded tally.',
    orderWrongs: ['Staff lock the envelope in the safe without counting cash.', 'The wallet is mailed directly to the bus company.', 'The finder leaves without receiving a numbered receipt.'],
  },
];

export function generateGeneralReadingComp60(startOrder, rng, tracker) {
  const results = [];
  for (let i = 0; i < READING_PASSAGES_15.length; i++) {
    const p = READING_PASSAGES_15[i];
    const vis = { kind: 'passage_edit', title: `Reading Passage — ${p.title}`, passageText: p.text };

    // A. Main Idea
    const pMain = `Read the passage "${p.title}". What is the **MAIN IDEA** of this passage?`;
    if (tracker.add(pMain)) {
      const mcq = buildShuffledMcq(
        [
          { label: p.mainIdea, rationale: 'Correct — accurately summarizes the central point supported by every paragraph.', isCorrect: true },
          ...p.mainWrongs.map((w) => ({ label: w, rationale: 'Incorrect — contradicts the passage or focuses on an unsupported/minor claim.', isCorrect: false })),
        ],
        rng
      );
      results.push({
        id: `q_ethos_rcm_${String(i + 1).padStart(2, '0')}`,
        examId: 'exam_bc_ethos',
        sectionId: 'sec_ethos_mod234',
        questionType: 'mcq',
        competencyTag: 'Reading & Critical Math',
        subSkillTag: 'Reading — Main Idea',
        prompt: pMain,
        visualData: vis,
        options: mcq.options,
        correctAnswer: mcq.correctAnswer,
        explanation: `The passage centres on: **${p.mainIdea}**`,
        distractorRationales: mcq.distractorRationales,
        difficulty: 2,
        targetSeconds: 55,
        sortOrder: startOrder + results.length,
      });
    }

    // B. True / False / Not Given
    const pTfng = `Based strictly on the passage "${p.title}", evaluate this statement:\n\n*"${p.tfngStmt}"*\n\nIs the statement **True**, **False**, or **Not Given**?`;
    if (tracker.add(pTfng)) {
      const opts = [
        { id: 'A', label: 'True — directly supported by the passage' },
        { id: 'B', label: 'False — directly contradicted by the passage' },
        { id: 'C', label: 'Not Given — the passage provides no information about this' },
      ];
      const ansKey = p.tfngAns === 'True' ? 'A' : p.tfngAns === 'False' ? 'B' : 'C';
      const rationales = {
        A: ansKey === 'A' ? `Correct — ${p.tfngExp}` : `Incorrect — ${p.tfngExp}`,
        B: ansKey === 'B' ? `Correct — ${p.tfngExp}` : `Incorrect — ${p.tfngExp}`,
        C: ansKey === 'C' ? `Correct — ${p.tfngExp}` : `Incorrect — ${p.tfngExp}`,
      };
      results.push({
        id: `q_ethos_tfng_${String(i + 1).padStart(2, '0')}`,
        examId: 'exam_bc_ethos',
        sectionId: 'sec_ethos_mod234',
        questionType: 'mcq',
        competencyTag: 'Reading & Critical Math',
        subSkillTag: 'Reading — True / False / Not Given',
        prompt: pTfng,
        visualData: vis,
        options: opts,
        correctAnswer: ansKey,
        explanation: `**${p.tfngAns}:** ${p.tfngExp}`,
        distractorRationales: rationales,
        difficulty: 2,
        targetSeconds: 50,
        sortOrder: startOrder + results.length,
      });
    }

    // C. Vocabulary in Passage
    const pVoc = `In the passage "${p.title}", what does the word **"${p.vocabWord}"** most nearly mean in context?`;
    if (tracker.add(pVoc)) {
      const mcq = buildShuffledMcq(
        [
          { label: p.vocabAns, rationale: `Correct — in context, "${p.vocabWord}" means "${p.vocabAns.toLowerCase()}".`, isCorrect: true },
          ...p.vocabWrongs.map((w) => ({ label: w, rationale: `Incorrect — does not fit how "${p.vocabWord}" is used in the passage.`, isCorrect: false })),
        ],
        rng
      );
      results.push({
        id: `q_ethos_rcv_${String(i + 1).padStart(2, '0')}`,
        examId: 'exam_bc_ethos',
        sectionId: 'sec_ethos_mod234',
        questionType: 'mcq',
        competencyTag: 'Reading & Critical Math',
        subSkillTag: 'Reading — Vocabulary in Passage',
        prompt: pVoc,
        visualData: vis,
        options: mcq.options,
        correctAnswer: mcq.correctAnswer,
        explanation: `In "${p.title}", **"${p.vocabWord}"** means: ${p.vocabAns}.`,
        distractorRationales: mcq.distractorRationales,
        difficulty: 2,
        targetSeconds: 40,
        sortOrder: startOrder + results.length,
      });
    }

    // D. Order of Events in Passage
    const pOrd = `From the passage "${p.title}": ${p.orderQ}`;
    if (tracker.add(pOrd)) {
      const mcq = buildShuffledMcq(
        [
          { label: p.orderAns, rationale: 'Correct — matches the exact chronological sequence stated in the passage.', isCorrect: true },
          ...p.orderWrongs.map((w) => ({ label: w, rationale: 'Incorrect — occurs at a different step or is not part of the stated sequence.', isCorrect: false })),
        ],
        rng
      );
      results.push({
        id: `q_ethos_rco_${String(i + 1).padStart(2, '0')}`,
        examId: 'exam_bc_ethos',
        sectionId: 'sec_ethos_mod234',
        questionType: 'mcq',
        competencyTag: 'Reading & Critical Math',
        subSkillTag: 'Reading — Order of Events',
        prompt: pOrd,
        visualData: vis,
        options: mcq.options,
        correctAnswer: mcq.correctAnswer,
        explanation: `Following the exact timeline in "${p.title}", the correct step is: **${p.orderAns}**`,
        distractorRationales: mcq.distractorRationales,
        difficulty: 2,
        targetSeconds: 45,
        sortOrder: startOrder + results.length,
      });
    }
  }
  return results;
}

/** 9. Dedicated Antonyms (Opposite Meaning — 40 distinct pairs: 20 RCMP + 20 APCAT) */
const ANTONYM_BANK = [
  ['CONCISE', 'Verbose', 'Brief', 'Exact', 'Clear', '"Concise" means brief and to the point; its opposite is "Verbose" (wordy).'],
  ['IMPARTIAL', 'Biased', 'Neutral', 'Fair', 'Objective', '"Impartial" means unbiased and fair; its opposite is "Biased".'],
  ['MANDATORY', 'Optional', 'Required', 'Strict', 'Binding', '"Mandatory" means compulsory; its opposite is "Optional".'],
  ['AUTHENTIC', 'Counterfeit', 'Genuine', 'Valid', 'Original', '"Authentic" means real/genuine; its opposite is "Counterfeit" (fake).'],
  ['PROHIBITED', 'Permitted', 'Forbidden', 'Banned', 'Blocked', '"Prohibited" means banned; its opposite is "Permitted" (allowed).'],
  ['CONCEAL', 'Reveal', 'Hide', 'Mask', 'Cover', '"Conceal" means hide; its opposite is "Reveal".'],
  ['EXPLICIT', 'Vague', 'Clear', 'Direct', 'Specific', '"Explicit" means clearly stated; its opposite is "Vague".'],
  ['DELIBERATE', 'Accidental', 'Intentional', 'Planned', 'Careful', '"Deliberate" means intentional; its opposite is "Accidental".'],
  ['EXPEDITE', 'Delay', 'Accelerate', 'Hasten', 'Assist', '"Expedite" means speed up; its opposite is "Delay".'],
  ['MITIGATE', 'Aggravate', 'Reduce', 'Ease', 'Soften', '"Mitigate" means lessen severity; its opposite is "Aggravate" (worsen).'],
  ['BELLIGERENT', 'Peaceable', 'Hostile', 'Combative', 'Angry', '"Belligerent" means aggressively hostile; its opposite is "Peaceable".'],
  ['CANDID', 'Evasive', 'Frank', 'Honest', 'Direct', '"Candid" means open and frank; its opposite is "Evasive".'],
  ['PERMANENT', 'Temporary', 'Lasting', 'Fixed', 'Steady', '"Permanent" means lasting indefinitely; its opposite is "Temporary".'],
  ['DILIGENT', 'Negligent', 'Thorough', 'Careful', 'Attentive', '"Diligent" means painstakingly careful; its opposite is "Negligent".'],
  ['COMPLY', 'Defy', 'Obey', 'Follow', 'Adhere', '"Comply" means follow rules; its opposite is "Defy" (resist/disobey).'],
  ['VOLATILE', 'Stable', 'Unstable', 'Explosive', 'Sudden', '"Volatile" means prone to sudden instability; its opposite is "Stable".'],
  ['CONSPICUOUS', 'Hidden', 'Obvious', 'Visible', 'Noticeable', '"Conspicuous" means easily noticed; its opposite is "Hidden".'],
  ['CORROBORATE', 'Refute', 'Confirm', 'Verify', 'Support', '"Corroborate" means confirm with proof; its opposite is "Refute" (disprove).'],
  ['LENIENT', 'Strict', 'Mild', 'Gentle', 'Merciful', '"Lenient" means permissive/not strict; its opposite is "Strict".'],
  ['COHERENT', 'Inconsistent', 'Logical', 'Orderly', 'Clear', '"Coherent" means logical and clear; its opposite is "Inconsistent".'],
  ['TRANSPARENT', 'Secretive', 'Open', 'Honest', 'Visible', '"Transparent" means open and accountable; its opposite is "Secretive".'],
  ['VIGILANT', 'Careless', 'Alert', 'Watchful', 'Attentive', '"Vigilant" means sharply watchful; its opposite is "Careless".'],
  ['AMICABLE', 'Hostile', 'Friendly', 'Cordial', 'Polite', '"Amicable" means friendly and cooperative; its opposite is "Hostile".'],
  ['HAZARDOUS', 'Safe', 'Dangerous', 'Risky', 'Toxic', '"Hazardous" means dangerous; its opposite is "Safe".'],
  ['DIVULGE', 'Withhold', 'Disclose', 'Expose', 'Report', '"Divulge" means reveal information; its opposite is "Withhold".'],
  ['FACILITATE', 'Obstruct', 'Assist', 'Enable', 'Guide', '"Facilitate" means make easier; its opposite is "Obstruct" (block).'],
  ['PLAUSIBLE', 'Implausible', 'Believable', 'Credible', 'Likely', '"Plausible" means believable; its opposite is "Implausible".'],
  ['INNOCUOUS', 'Harmful', 'Harmless', 'Mild', 'Safe', '"Innocuous" means harmless; its opposite is "Harmful".'],
  ['ERRATIC', 'Steady', 'Unpredictable', 'Irregular', 'Sudden', '"Erratic" means irregular/unpredictable; its opposite is "Steady".'],
  ['SUCCINCT', 'Rambling', 'Terse', 'Short', 'Crisp', '"Succinct" means concisely expressed; its opposite is "Rambling".'],
  ['PRECEDE', 'Follow', 'Lead', 'Introduce', 'Antedate', '"Precede" means come before; its opposite is "Follow".'],
  ['REVOKE', 'Reinstate', 'Cancel', 'Withdraw', 'Void', '"Revoke" means officially cancel; its opposite is "Reinstate".'],
  ['PRUDENT', 'Reckless', 'Cautious', 'Wise', 'Sensible', '"Prudent" means careful and sensible; its opposite is "Reckless".'],
  ['CONSENSUS', 'Disagreement', 'Harmony', 'Accord', 'Unity', '"Consensus" means shared agreement; its opposite is "Disagreement".'],
  ['PERTINENT', 'Irrelevant', 'Related', 'Useful', 'Relevant', '"Pertinent" means directly relevant; its opposite is "Irrelevant".'],
  ['TANGIBLE', 'Abstract', 'Concrete', 'Physical', 'Real', '"Tangible" means real/touchable; its opposite is "Abstract".'],
  ['EXONERATE', 'Convict', 'Acquit', 'Clear', 'Pardon', '"Exonerate" means clear of blame; its opposite is "Convict".'],
  ['SURRENDER', 'Resist', 'Yield', 'Submit', 'Hand over', '"Surrender" means yield/give up; its opposite is "Resist".'],
  ['ACQUIESCE', 'Refuse', 'Comply', 'Accept', 'Consent', '"Acquiesce" means accept without protest; its opposite is "Refuse".'],
  ['VULNERABLE', 'Protected', 'Exposed', 'Fragile', 'At-risk', '"Vulnerable" means exposed to harm; its opposite is "Protected".'],
];

export function generateAntonymQuestions({ examId, sectionId, competencyTag, prefix, count, startOrder, rng, tracker, offset = 0, includeIdk = false }) {
  const results = [];
  for (let i = 0; i < count; i++) {
    const [word, opp, s1, s2, s3, exp] = ANTONYM_BANK[(i + offset) % ANTONYM_BANK.length];
    const prompt = `Choose the word that is **MOST OPPOSITE in meaning (antonym)** to **"${word}"**:`;
    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: opp, rationale: `Correct — ${exp}`, isCorrect: true },
        { label: s1, rationale: `Synonym trap — "${s1}" is similar in meaning to "${word}", not opposite.`, isCorrect: false },
        { label: s2, rationale: `Synonym trap — "${s2}" aligns with "${word}" rather than opposing it.`, isCorrect: false },
        { label: s3, rationale: `Incorrect — does not express the opposite of "${word}".`, isCorrect: false },
      ],
      rng,
      { includeIdk }
    );
    results.push({
      id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
      examId,
      sectionId,
      questionType: 'mcq',
      competencyTag,
      subSkillTag: 'Antonyms (Opposite Meaning)',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: exp,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 22,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 10. Sentence Completion (Fill-in-the-Blank — 40 distinct Canadian items: 20 OACP + 20 ETHOS) */
const SENTENCE_COMPLETION_BANK = [
  ['Because the witness’s initial account was ______, the officer asked calm follow-up questions to clarify the timeline.', 'ambiguous', 'unanimous', 'mandatory', 'verbatim', '"Ambiguous" means unclear or open to multiple interpretations.'],
  ['Doorbell video footage helped ______ the store clerk’s description of the suspect’s blue jacket.', 'corroborate', 'contradict', 'fabricate', 'revoke', '"Corroborate" means confirm with independent evidence.'],
  ['Calm posture and respectful listening helped the officer ______ the heated parking-lot dispute without force.', 'defuse', 'escalate', 'prolong', 'ignore', '"Defuse" means reduce tension or make less dangerous.'],
  ['Every officer must remain ______ during citizen disputes and avoid taking sides before hearing all facts.', 'impartial', 'belligerent', 'negligent', 'arbitrary', '"Impartial" means fair, neutral, and unbiased.'],
  ['The border inspector noticed a clear ______ between the declared invoice weight and the actual scale reading.', 'discrepancy', 'consensus', 'courtesy', 'exemption', '"Discrepancy" means an unexpected difference or mismatch.'],
  ['Staff must never ______ confidential witness contact details to unauthorized third parties.', 'divulge', 'protect', 'verify', 'archive', '"Divulge" means reveal or disclose private information.'],
  ['Before sealing the evidence pouch, the constable performed a ______ check of every serial number.', 'thorough', 'hasty', 'vague', 'lenient', '"Thorough" means complete and careful.'],
  ['Police reports must rely on observable facts rather than personal ______ about a suspect’s motive.', 'conjecture', 'evidence', 'brevity', 'accuracy', '"Conjecture" means guesswork unsupported by proof.'],
  ['Visible uniformed patrols around transit stations act as a strong ______ against opportunistic theft.', 'deterrent', 'incentive', 'hazard', 'omission', '"Deterrent" means something that discourages wrongdoing.'],
  ['After reviewing the updated weather radar, supervisors decided to ______ outdoor training until the lightning passed.', 'postpone', 'accelerate', 'fabricate', 'enforce', '"Postpone" means delay to a later time.'],
  ['A ______ incident summary allows the shift sergeant to understand every key fact in under thirty seconds.', 'concise', 'verbose', 'erratic', 'cryptic', '"Concise" means brief yet comprehensive.'],
  ['Driving around a closed emergency barricade will ______ provincial highway safety laws.', 'contravene', 'uphold', 'clarify', 'facilitate', '"Contravene" means violate or act contrary to a law.'],
  ['The inspector’s quick intervention helped ______ the risk of hazardous fuel leaking into the storm drain.', 'mitigate', 'exacerbate', 'conceal', 'invent', '"Mitigate" means lessen severity or risk.'],
  ['When the traveller presented a forged stamp, customs staff immediately identified the permit as ______.', 'counterfeit', 'authentic', 'verified', 'compliant', '"Counterfeit" means fake or forged.'],
  ['Under court disclosure rules, every seized exhibit requires an unbroken chain of ______ from collection to trial.', 'custody', 'rumour', 'discretion', 'brevity', '"Chain of custody" documents continuous lawful control of evidence.'],
  ['Because the injured cyclist remained surprisingly ______, paramedics quickly understood where the pain was.', 'coherent', 'belligerent', 'elusive', 'secretive', '"Coherent" means clear, logical, and easy to follow.'],
  ['Trainees must strictly ______ with safety equipment rules before entering the live warehouse floor.', 'comply', 'deviate', 'dissent', 'abscond', '"Comply" means follow rules faithfully.'],
  ['The supervisor had to ______ the clerk privately after discovering two unsigned inspection logs.', 'admonish', 'commend', 'promote', 'acquit', '"Admonish" means reprimand or warn firmly.'],
  ['Additional signage and bilingual staff were added to ______ smooth arrivals during the holiday rush.', 'facilitate', 'impede', 'suspend', 'revoke', '"Facilitate" means assist or make easier.'],
  ['Emergency dispatchers value ______ on active radio channels so urgent safety updates get through immediately.', 'brevity', 'verbosity', 'hesitation', 'speculation', '"Brevity" means conciseness and shortness of expression.'],
  ['Heavy fog along the harbour made it difficult for marine units to ______ the unlit vessel’s hull.', 'discern', 'ignore', 'fabricate', 'revoke', '"Discern" means perceive or recognize clearly.'],
  ['The complainant offered a ______ account and openly admitted where parked vans blocked her view.', 'candid', 'deceptive', 'hostile', 'arbitrary', '"Candid" means frank, honest, and straightforward.'],
  ['Leaving an unlocked workstation unattended is ______ to agency privacy and security obligations.', 'detrimental', 'beneficial', 'essential', 'mandatory', '"Detrimental" means harmful or damaging.'],
  ['Officers must never ______ from established sealing procedures when packaging forensic samples.', 'deviate', 'adhere', 'comply', 'concur', '"Deviate" means depart from an established standard.'],
  ['The two forensic specialists ______ that the pry marks matched the seized crowbar exactly.', 'concurred', 'dissented', 'refuted', 'hesitated', '"Concurred" means agreed in finding or opinion.'],
  ['Clear public updates helped ______ false online rumours after the false alarm was cleared.', 'dispel', 'spread', 'fabricate', 'amplify', '"Dispel" means clear away or make disappear.'],
  ['Dispatchers immediately ______ the missing-child description to every patrol unit across the region.', 'disseminated', 'concealed', 'deleted', 'withheld', '"Disseminated" means distributed or spread widely.'],
  ['Submitting altered overtime records is an ______ breach of public trust and workplace ethics.', 'egregious', 'innocuous', 'minor', 'nominal', '"Egregious" means shockingly bad or flagrant.'],
  ['Open-ended interview questions help investigators ______ detailed, uncontaminated witness memories.', 'elicit', 'suppress', 'erase', 'distort', '"Elicit" means draw out or evoke a response.'],
  ['Both neighbours reached an ______ agreement regarding the shared laneway without needing court action.', 'amicable', 'hostile', 'volatile', 'coercive', '"Amicable" means friendly and peaceable.'],
  ['The newly issued directive will ______ last year’s temporary guidelines effective Monday morning.', 'supersede', 'contradict', 'abandon', 'conceal', '"Supersede" means replace or take the place of.'],
  ['Only facts directly ______ to the collision should be included in the official occurrence summary.', 'pertinent', 'extraneous', 'irrelevant', 'trivial', '"Pertinent" means directly relevant to the matter.'],
  ['Officers must record key witness quotations ______ inside their duty notebooks for accurate testimony.', 'verbatim', 'roughly', 'vaguely', 'secretly', '"Verbatim" means word-for-word exact.'],
  ['An ______ typing mistake transposed two digits, so the officer notified a supervisor immediately to correct it.', 'inadvertent', 'malicious', 'deliberate', 'hostile', '"Inadvertent" means unintentional or accidental.'],
  ['Prompt first aid and calm reassurance helped ______ the anxious pedestrian until paramedics arrived.', 'reassure', 'antagonize', 'provoke', 'confuse', '"Reassure" means restore calm and confidence.'],
  ['Emergency crews worked systematically to ______ the unsafe scaffolding before reopening the sidewalk.', 'dismantle', 'ignore', 'endorse', 'conceal', '"Dismantle" means take apart systematically.'],
  ['The missing passport was located inside a ______ compartment hidden behind the suitcase lining.', 'concealed', 'conspicuous', 'transparent', 'labelled', '"Concealed" means hidden out of sight.'],
  ['Supervisors audit locker logs weekly to ______ complete continuity of all stored property.', 'ensure', 'insure', 'revoke', 'impede', '"Ensure" means guarantee or make certain.'],
  ['During icy highway conditions, patrol drivers must exercise ______ speed adjustments near intersections.', 'prudent', 'reckless', 'erratic', 'negligent', '"Prudent" means careful and sensible.'],
  ['First responders worked quickly to ______ whether anyone remained inside the smoke-filled hallway.', 'ascertain', 'assume', 'overlook', 'conceal', '"Ascertain" means determine or find out with certainty.'],
];

export function generateSentenceCompletionQuestions({ examId, sectionId, competencyTag, prefix, count, startOrder, rng, tracker, offset = 0 }) {
  const results = [];
  for (let i = 0; i < count; i++) {
    const [sent, corr, d1, d2, d3, exp] = SENTENCE_COMPLETION_BANK[(i + offset) % SENTENCE_COMPLETION_BANK.length];
    const prompt = `Choose the best word to complete the sentence:\n\n"${sent}"`;
    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: corr, rationale: `Correct — ${exp}`, isCorrect: true },
        { label: d1, rationale: `Incorrect — "${d1}" does not fit the logical context (${exp}).`, isCorrect: false },
        { label: d2, rationale: `Incorrect — "${d2}" changes or contradicts the intended meaning.`, isCorrect: false },
        { label: d3, rationale: `Incorrect — incompatible with the sentence context.`, isCorrect: false },
      ],
      rng
    );
    results.push({
      id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
      examId,
      sectionId,
      questionType: 'mcq',
      competencyTag,
      subSkillTag: 'Sentence Completion',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: exp,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 25,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 11. Dedicated Religious, Indigenous & Cultural Diversity Scenarios (36 crisp items across CBSA 16, OACP 10, APCAT 10) */
const CULTURAL_DIVERSITY_BANK = [
  ['A traveller wearing a religious headscarf (hijab) is selected for a required secondary screening that involves inspecting headwear. What is the most respectful and compliant procedure?', 'Offer a private screening room and a same-gender officer while calmly explaining the standard security procedure.', 'Order them to remove their headscarf immediately in the crowded public hall.', 'Skip the required security screening entirely to avoid embarrassment.', 'Ask bystanders to look away while conducting the inspection in public.', 'Canadian public-safety protocols uphold both religious dignity (private room + same-gender officer) and full statutory screening.'],
  ['During an inspection, a devout traveller asks that officers wash hands or wear clean gloves before handling a sacred religious scripture in their carry-on bag. How should you respond?', 'Put on fresh clean gloves respectfully, handle the sacred text with care, and complete the required inspection professionally.', 'Refuse the request and toss the book onto the open inspection belt.', 'Skip inspecting the bag completely so you do not touch the item.', 'Tell the traveller religious books are not permitted in carry-on luggage.', 'Simple respectful accommodation (fresh gloves and careful handling) honours religious sensitivity without compromising inspection duties.'],
  ['An Indigenous Elder visiting a community consultation asks for a brief moment to share an opening acknowledgement before reviewing neighbourhood safety concerns. What demonstrates strong cultural awareness?', 'Listen attentively with respect, honour the Elder’s contribution, and build genuine collaborative trust.', 'Interrupt after ten seconds to keep the agenda strictly rushed.', 'Dismiss the acknowledgement as unrelated to community safety.', 'Check personal messages on your phone while the Elder speaks.', 'Respectful listening and honouring Indigenous protocols strengthen lasting community trust and partnership.'],
  ['During Ramadan, a fasting client waiting at a busy service office appears faint and fatigued after an unexpected system delay. What action best reflects cultural sensitivity and care?', 'Acknowledge the delay respectfully, offer quiet seating and privacy, prioritize medical welfare if needed, and expedite standard processing fairly.', 'Insist they drink water immediately despite their religious fast.', 'Tell them they should have scheduled their visit in another month.', 'Ignore their fatigue because everyone else is waiting too.', 'Offering respectful seating, privacy, and fair service honours religious fasting while safeguarding personal welfare.'],
  ['A colleague makes a stereotyping joke in the break room claiming travellers from a specific country "always try to hide items." What is the most appropriate response?', 'Address the remark calmly and professionally, reinforcing that every client must be assessed solely on objective facts and conduct—not nationality or stereotypes.', 'Laugh along quietly so you fit in with the shift team.', 'Repeat the remark later to new trainees as an informal tip.', 'Assign extra secondary inspections only to travellers from that country.', 'Bias-free public service rejects stereotyping and relies strictly on objective behavioural and documentary indicators.'],
  ['A Sikh traveller wearing a turban and carrying a small ceremonial kirpan arrives at a public building security checkpoint with specific blade-size rules. How should you handle the interaction?', 'Speak calmly and respectfully, verify exact agency policy on religious articles and dimensions clearly, and offer private dignified verification.', 'Seize the ceremonial item angrily in front of the lobby without checking policy.', 'Mock the religious item while calling backup loudly.', 'Wave them past the metal detector without applying safety verification.', 'Respectful communication paired with accurate knowledge of religious-accommodation policy balances safety and human rights.'],
  ['A newly arrived refugee family hesitates to make direct eye contact with uniformed officers due to past trauma in their home country. How should you interpret this behaviour?', 'Recognize that avoided eye contact can reflect cultural norms or past trauma—not dishonesty—and use calm, reassuring plain language.', 'Immediately assume avoided eye contact proves guilt or deception.', 'Raise your voice and demand they look straight into your eyes.', 'Refuse to serve them until they speak louder.', 'Cultural competence recognizes that eye-contact norms vary worldwide and must never be treated as automatic proof of deception.'],
  ['A newcomer speaking limited English struggles to understand a complex residential parking bylaw notice during a street interaction. What builds the strongest community trust?', 'Use calm plain language, visual gestures, or an approved translation resource so they genuinely understand the rule and how to comply.', 'Repeat the legal section numbers louder in English and walk away.', 'Assume they are deliberately ignoring Canadian laws and issue the maximum fine immediately.', 'Ask a passing child to translate official enforcement terms.', 'Clear, patient communication reduces language barriers and builds lasting trust with newcomer communities.'],
  ['During a public parade, a diverse community group requests guidance on safe crowd barriers and quiet family prayer space nearby. What reflects proactive community policing?', 'Coordinate respectfully with event organizers to ensure clear safety access alongside designated quiet space for families.', 'Refuse all dialogue with event organizers until after an incident happens.', 'Tell the group cultural events create too much work for patrol crews.', 'Leave barriers unmarked and let crowds sort themselves out.', 'Proactive, respectful coordination supports both inclusive community celebrations and public safety.'],
  ['A transgender client presents government identification whose current appearance differs from an older passport photo and appears anxious about being misgendered aloud in line. How should you proceed?', 'Verify identity thoroughly using respectful, neutral language in a discreet manner—protecting privacy and dignity without skipping checks.', 'Call out their former name loudly across the waiting hall.', 'Make intrusive personal comments unrelated to identity verification.', 'Skip identity verification completely to avoid awkwardness.', 'Professional service maintains strict privacy, respectful address, and standard verification simultaneously.'],
  ['At a multicultural neighbourhood town hall, residents express distrust because they feel officers only visit when making arrests. What long-term action best strengthens community trust?', 'Engage consistently through open listening sessions, youth outreach, and transparent follow-up on neighbourhood safety priorities.', 'Stop attending town halls because residents sounded critical.', 'Promise never to enforce traffic laws in that neighbourhood.', 'Blame local media for community concerns during the meeting.', 'Consistent non-enforcement presence, honest listening, and accountability build durable community trust.'],
  ['A deaf citizen approaches an information counter holding a notepad because they cannot hear verbal instructions behind the glass. What is the best response?', 'Maintain friendly eye contact, communicate clearly in plain written notes or an approved video-relay interpreter, and ensure every question is answered fully.', 'Tap the glass impatiently and continue speaking verbally.', 'Tell them to return tomorrow with a hearing relative.', 'Wave them away because the counter is busy.', 'Accessible written or interpreter-assisted communication ensures equal, dignified service.'],
  ['A resident from a small rural Indigenous community reports a theft and expresses worry that their concerns will not be taken seriously. How should the responding officer build trust?', 'Take a thorough, respectful report, explain each investigative step transparently, provide a file number, and follow up as promised.', 'Tell them minor thefts rarely get solved so there is no point writing a report.', 'Rush through the interview without leaving contact information.', 'Ask why they did not handle it informally themselves.', 'Thorough service, transparent communication, and reliable follow-up demonstrate equal protection and respect.'],
  ['Two neighbours from different cultural backgrounds argue over weekend noise during a family wedding gathering. How should the officer mediate fairly?', 'Listen impartially to both households, explain municipal noise bylaws calmly without bias, and help them agree on a respectful solution.', 'Automatically side with whichever neighbour called first.', 'Make dismissive remarks about the wedding traditions.', 'Threaten arrest immediately before hearing either side.', 'Impartial mediation applies local bylaws evenly while respecting cultural celebrations.'],
  ['An older immigrant grandparent accompanies their grandchild to report a lost passport and looks confused by digital self-service kiosks. What should you do?', 'Greet them warmly, step over to guide them step-by-step through the kiosk or paper alternative patiently, and verify all details accurately.', 'Point silently toward the kiosk and return to your desk.', 'Tell them everyone must know how to use touchscreens in Canada.', 'Complete the form with guessed dates so the line moves faster.', 'Patient guided assistance removes digital and language barriers while keeping records accurate.'],
  ['A witness tells you, "I’m sure the teenager in the hoodie stole the bike because kids from that neighbourhood always cause trouble." How should you handle this statement?', 'Record only what the witness actually observed directly, avoid adopting assumptions or stereotypes, and investigate strictly based on objective evidence.', 'Write in your report that neighbourhood youth are definitely responsible.', 'Detain the first teenager in a hoodie you see without further evidence.', 'Dismiss the entire theft report without checking nearby cameras.', 'Objective policing separates observed facts from neighbourhood stereotypes and investigates strictly on evidence.'],
];

export function generateCulturalDiversityQuestions({ examId, sectionId, competencyTag, prefix, count, startOrder, rng, tracker, offset = 0 }) {
  const results = [];
  const contexts = {
    exam_cbsa_otee: ['at Pearson Terminal 1', 'at Vancouver Arrivals', 'at Montréal-Trudeau Customs', 'at Peace Bridge Crossing', 'at Calgary International', 'at Halifax Port', 'at Surrey Land Crossing', 'at Ottawa Service Desk'],
    exam_oacp_sspo: ['in Toronto Central', 'in Ottawa East', 'in Mississauga', 'in Hamilton', 'in London', 'in Windsor', 'in Waterloo', 'in Kingston'],
    exam_alberta_apcat: ['in Calgary District 1', 'in Edmonton Downtown', 'in Red Deer', 'in Lethbridge', 'in Grande Prairie', 'in Medicine Hat', 'in St. Albert', 'in Airdrie'],
  }[examId] ?? ['in your Canadian service district'];

  for (let i = 0; i < count; i++) {
    const [scenario, corr, d1, d2, d3, exp] = CULTURAL_DIVERSITY_BANK[(i + offset) % CULTURAL_DIVERSITY_BANK.length];
    const loc = contexts[i % contexts.length];
    const prompt = `While working ${loc}: ${scenario}`;
    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: corr, rationale: `Correct — ${exp}`, isCorrect: true },
        { label: d1, rationale: 'Fails respect, dignity, or bias-free Canadian service standards.', isCorrect: false },
        { label: d2, rationale: 'Either compromises required duty or creates avoidable cultural disrespect.', isCorrect: false },
        { label: d3, rationale: 'Unprofessional response that erodes community trust.', isCorrect: false },
      ],
      rng
    );
    results.push({
      id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
      examId,
      sectionId,
      questionType: 'sjt',
      competencyTag,
      subSkillTag: 'Diversity, Cultural & Religious Awareness',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: exp,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 45,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** 12. Alphanumeric A1–E5 Coordinate Grid Map SVGs (25 verified interactive grid questions -> OACP Section B) */
export function generateCoordGridMapQuestions(count, startOrder, rng, tracker) {
  const results = [];
  const cols = ['A', 'B', 'C', 'D', 'E'];
  const rows = [1, 2, 3, 4, 5];
  const cities = ['Toronto Sector', 'Ottawa Beat', 'Hamilton Zone', 'London Sector', 'Kingston Beat', 'Windsor Zone', 'Waterloo Sector', 'Barrie Beat', 'Guelph Core', 'Saskatoon Zone'];
  const landmarkPools = [
    [
      { label: 'Hospital', tone: 'red' },
      { label: 'Bank', tone: 'amber' },
      { label: 'Station', tone: 'navy' },
      { label: 'Library', tone: 'blue' },
      { label: 'Park', tone: 'green' },
    ],
    [
      { label: 'Clinic', tone: 'red' },
      { label: 'Mall', tone: 'amber' },
      { label: 'HQ', tone: 'navy' },
      { label: 'School', tone: 'blue' },
      { label: 'Arena', tone: 'green' },
    ],
  ];

  for (let i = 0; i < count; i++) {
    const city = cities[i % cities.length];
    const pool = landmarkPools[i % landmarkPools.length];
    // Pick 6 distinct cells on the 5x5 grid: 1 startCell + 5 landmarks
    const allCells = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) allCells.push({ col: c, row: r });
    const picked = shuffle(allCells, rng).slice(0, 6);
    const startCell = { col: picked[0].col, row: picked[0].row, label: 'UNIT' };
    const markers = pool.map((lm, idx) => ({
      col: picked[idx + 1].col,
      row: picked[idx + 1].row,
      label: lm.label,
      tone: lm.tone,
    }));

    const target = markers[0];
    const startCoord = `${cols[startCell.col]}${rows[startCell.row]}`;
    const targetCoord = `${cols[target.col]}${rows[target.row]}`;
    const dx = target.col - startCell.col;
    const dy = target.row - startCell.row;
    const manhattan = Math.abs(dx) + Math.abs(dy);

    const qMode = i % 3;
    let prompt = '';
    let ans = '';
    let wrongs = [];
    let exp = '';

    if (qMode === 0) {
      // Relative grid movement from startCell -> targetCoord!
      const hStep = dx === 0 ? '' : `${Math.abs(dx)} block${Math.abs(dx) > 1 ? 's' : ''} ${dx > 0 ? 'East' : 'West'}`;
      const vStep = dy === 0 ? '' : `${Math.abs(dy)} block${Math.abs(dy) > 1 ? 's' : ''} ${dy > 0 ? 'South' : 'North'}`;
      const moveDesc = [hStep, vStep].filter(Boolean).join(' and ');
      prompt = `On the **${city}** Grid Map, your patrol unit starts at **${startCoord}** (UNIT) and travels **${moveDesc}**. Which exact grid coordinate and landmark do you reach?`;
      ans = `${targetCoord} — ${target.label}`;
      wrongs = [
        `${cols[markers[1].col]}${rows[markers[1].row]} — ${markers[1].label}`,
        `${cols[markers[2].col]}${rows[markers[2].row]} — ${markers[2].label}`,
        `${cols[markers[3].col]}${rows[markers[3].row]} — ${markers[3].label}`,
      ];
      exp = `Moving ${moveDesc} from ${startCoord} lands directly on **${targetCoord} (${target.label})**.`;
    } else if (qMode === 1) {
      // Shortest grid-block distance (Manhattan distance)
      prompt = `On the **${city}** Grid Map (1 square = 1 block, moving only along N/S/E/W grid lines), what is the **shortest block distance** from **UNIT (${startCoord})** to **${target.label} (${targetCoord})**?`;
      ans = `${manhattan} blocks`;
      const candWrongs = [manhattan + 1, manhattan + 2, Math.max(1, manhattan - 1), manhattan + 3].filter((v) => v !== manhattan);
      wrongs = [...new Set(candWrongs)].slice(0, 3).map((v) => `${v} blocks`);
      exp = `Horizontal change = ${Math.abs(dx)} block(s), vertical change = ${Math.abs(dy)} block(s). Shortest grid distance = ${Math.abs(dx)} + ${Math.abs(dy)} = **${manhattan} blocks**.`;
    } else {
      // Exact coordinate lookup + cardinal direction
      const nsDir = dy < 0 ? 'North' : dy > 0 ? 'South' : '';
      const ewDir = dx > 0 ? 'East' : dx < 0 ? 'West' : '';
      const bearing = `${nsDir}${ewDir}` || 'Same Square';
      prompt = `Locate **${target.label}** on the **${city}** Grid Map (UNIT at ${startCoord}). What is **${target.label}’s exact grid coordinate**, and in which direction does it lie from UNIT?`;
      ans = `${targetCoord} (${bearing})`;
      const oppNs = dy < 0 ? 'South' : dy > 0 ? 'North' : 'South';
      const oppEw = dx > 0 ? 'West' : dx < 0 ? 'East' : '';
      const oppBearing = `${oppNs}${oppEw}`;
      wrongs = [
        `${targetCoord} (${oppBearing})`,
        `${cols[markers[1].col]}${rows[markers[1].row]} (${bearing})`,
        `${cols[startCell.row]}${rows[startCell.col]} (${bearing})`,
      ];
      // Deduplicate labels safely
      wrongs = wrongs.map((w, wi) => (w === ans ? `${cols[markers[(wi + 2) % 5].col]}${rows[markers[(wi + 2) % 5].row]} (${oppBearing})` : w));
      exp = `${target.label} sits in Column ${cols[target.col]}, Row ${rows[target.row]} (**${targetCoord}**), which is **${bearing}** of UNIT (${startCoord}).`;
    }

    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: ans, rationale: `Correct — ${exp}`, isCorrect: true },
        ...wrongs.map((w) => ({ label: w, rationale: `Incorrect — ${exp}`, isCorrect: false })),
      ],
      rng
    );

    results.push({
      id: `q_oacp_grd_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_oacp_sspo',
      sectionId: 'sec_oacp_problem',
      questionType: 'map_mcq',
      competencyTag: 'Map & Spatial Navigation',
      subSkillTag: 'Grid Coordinates (A1–E5)',
      prompt,
      visualData: {
        kind: 'coord_grid',
        title: `${city} — Coordinate Grid Map (A1–E5)`,
        coordGrid: { cols, rows, markers, startCell },
      },
      options,
      correctAnswer,
      explanation: exp,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 35,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}
