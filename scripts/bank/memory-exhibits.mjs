// 60 Distinct Canadian Forensic Memory Exhibits (20 RCMP Lineups, 20 Alberta APCAT Study Booklets, 20 BC ETHOS Play-Once Storyboards)
// Every recall question is strictly bound to its exact exhibit_id so students ALWAYS study the exact case they are quizzed on!
import { buildShuffledMcq, shuffle } from './utils.mjs';

const FIRST_NAMES = [
  'Liam', 'Noah', 'Ethan', 'Lucas', 'Mason', 'Caleb', 'Gavin', 'Trevor', 'Devon', 'Marcus',
  'Nadia', 'Chloe', 'Claire', 'Hannah', 'Sonia', 'Priya', 'Amira', 'Kendra', 'Tessa', 'Elena',
  'Victor', 'Darius', 'Ronan', 'Mateo', 'Julien', 'Benoit', 'Kieran', 'Nolan', 'Samir', 'Hector',
  'Owen', 'fiona', 'Lydia', 'Maya', 'Zoe', 'Amina', 'Leah', 'Mila', 'Sarah', 'Nora',
  'Aidan', 'Cole', 'Wyatt', 'Logan', 'Dylan', 'Gabe', 'grant', 'Shane', 'Brent', 'Kyle',
  'Colin', 'Simon', 'Derek', 'Isaac', 'Malik', 'Omar', 'Rafael', 'Tomas', 'Arjun', 'Rohan',
].map((n) => n[0].toUpperCase() + n.slice(1));

const LAST_NAMES = [
  'Bouchard', 'MacKenzie', 'Sinclair', 'Vandenberg', 'Kowalski', 'Desjardins', 'Al-Mansoor', 'Gill',
  'Chalmers', 'Lavoie', 'Harrington', 'Okafor', 'Leblanc', 'Sorensen', 'McAllister', 'Peltier',
  'Bhatia', 'Dufresne', 'Kerrigan', 'Valdez', 'Morin', 'Sandhu', 'Cormier', 'Tanguay',
  'Belanger', 'Cote', 'Ouellet', 'Boudreau', 'MacLeod', 'Gallant', 'Fraser', 'Bains',
  'Haddad', 'Delgado', 'Nowak', 'Fournier', 'Beaulieu', 'Cheung', 'Nadeau', 'Gauthier',
  'Whitaker', 'Callahan', 'Nolan', 'Poirier', 'Richer', 'Benoit', 'Laroche', 'Barton',
  'Sutherland', 'Keller', 'Vargas', 'McGrath', 'Dhillon', 'Caron', 'Dupuis', 'Arsenault',
  'Bouchard-Roy', 'Mendez', 'Grewal', 'Parent',
];

const JACKETS = [
  ['#334155', 'Charcoal utility jacket'],
  ['#1E3A8A', 'Navy nylon windbreaker'],
  ['#4D7C0F', 'Olive cargo vest'],
  ['#7F1D1D', 'Burgundy fleece pullover'],
  ['#0F766E', 'Teal rain shell'],
  ['#92400E', 'Tan canvas work coat'],
  ['#1E293B', 'Black leather bomber'],
  ['#4338CA', 'Indigo puffer vest'],
  ['#6B21A8', 'Plum zip hoodie'],
  ['#B45309', 'Ochre reflective parka'],
];

const HATS = [
  [null, 'No hat'],
  ['#B91C1C', 'Crimson baseball cap'],
  ['#1E293B', 'Black knit toque'],
  ['#15803D', 'Forest green cap'],
  ['#CA8A04', 'Mustard beanie'],
  ['#1D4ED8', 'Royal blue cap'],
];

const MARKS = [
  { label: 'Diagonal scar across right cheek', scarSide: 'right', glasses: false, beard: false },
  { label: 'Rectangular wire-frame eyeglasses', scarSide: null, glasses: true, beard: false },
  { label: 'Full dark trimmed beard, no glasses', scarSide: null, glasses: false, beard: true },
  { label: 'Vertical scar below left cheekbone', scarSide: 'left', glasses: false, beard: false },
  { label: 'Eyeglasses and short trimmed beard', scarSide: null, glasses: true, beard: true },
  { label: 'Silver hoop earring in left ear', scarSide: null, glasses: false, beard: false },
];

const VEHICLES = [
  ['#CBD5E1', 'Silver 4-Door Sedan'],
  ['#1E3A8A', 'Dark Blue Pickup Truck'],
  ['#B91C1C', 'Red Compact Hatchback'],
  ['#F8FAFC', 'White Cargo Van'],
  ['#334155', 'Charcoal Crossover SUV'],
  ['#15803D', 'Forest Green Station Wagon'],
  ['#78350F', 'Bronze Crew-Cab Truck'],
  ['#0F172A', 'Black Sport Coupe'],
];

const PROVINCES = ['BC', 'AB', 'SK', 'MB', 'ON', 'QC', 'NS', 'NB'];
const HIGHWAYS = [
  'Westbound on Highway 1 near Exit 44',
  'Eastbound on Trans-Canada Hwy near Salmon Arm',
  'Northbound on Highway 2 south of Red Deer',
  'Southbound on Highway 11 outside Saskatoon',
  'Eastbound on Highway 16 near Prince George',
  'Westbound on Highway 104 near Truro',
  'Northbound on Highway 97 approaching Kelowna',
  'Southbound on Highway 4 near Nanaimo',
  'Eastbound on Highway 3 past Lethbridge',
  'Westbound on Highway 7 near Moncton',
];

const SKIN_TONES = ['#E6B89C', '#F1C9A8', '#C99674', '#B57C58', '#F4D5B8'];
const HAIR_COLORS = ['#0F172A', '#78350F', '#451A03', '#334155', '#92400E'];

/**
 * Builds 19 new RCMP BOLO Exhibits (rcmp_ex_02 .. rcmp_ex_20) × 8 recall MCQs = 152 new Qs
 * (combined with existing 4 legacy rcmp_lineup_1 Qs + 4 more Qs on rcmp_lineup_1 = 160 RCMP Memory Qs total!)
 */
export function generateRcmpMemoryExhibitsAndQuestions(startOrder, rng, tracker) {
  const exhibits = [];
  const questions = [];

  // Keep Exhibit #1 compatible with legacy rcmp_lineup_1!
  exhibits.push({
    id: 'rcmp_lineup_1',
    kind: 'mugshot_lineup',
    title: 'RCMP Division E — Urgent Suspect & Vehicle BOLO',
    subtitle: 'Memorize faces, clothing, distinctive marks, vehicle details, and license plate before the countdown ends.',
    caseNumber: 'CASE #E-2026-884',
    cymbalsHint: 'CYMBALS Method: Scan Vehicle (Color, Year, Make, Body, All marks, License plate, Province) + Top-Down Person Scan.',
    sceneKey: 'rcmp_lineup_1',
  });

  // Add 4 extra questions to rcmp_lineup_1 so Exhibit #1 also has 8 total recall Qs (matching the 4 legacy seeded ones)
  const extraLegacy = [
    {
      sub: 'Memory — Facial Features & Clothing',
      p: 'From the RCMP Division E Suspect Lineup (file E-2026-884), which suspect was recorded at **5\'11" (180 cm)** wearing an **olive utility vest over a grey shirt**?',
      ans: 'Tariq Haddad',
      wrongs: ['Daniel Mercer', 'Owen Gallagher', 'Marcus Vance'],
      exp: 'Suspect #3, Tariq Haddad, is listed at 5\'11" (180 cm) with a full dark beard and an olive utility vest over a grey shirt.',
    },
    {
      sub: 'Memory — Timelines & Directions',
      p: 'According to the Associated Vehicle strip on Case #E-2026-884, at what exact time and direction was the silver sedan last spotted?',
      ans: '23:40 hrs — Westbound on Hwy 1 near Exit 44',
      wrongs: ['21:40 hrs — Eastbound on Hwy 1 near Exit 44', '23:15 hrs — Northbound on Hwy 99 near Exit 12', '00:40 hrs — Westbound on Hwy 1 near Exit 40'],
      exp: 'The vehicle strip explicitly states: Last Seen 23:40 hrs — Westbound on Hwy 1 near Exit 44.',
    },
    {
      sub: 'Memory — Facial Features & Marks',
      p: 'Which suspect in Case #E-2026-884 was the **tallest** at **6\'0" (183 cm)**?',
      ans: 'Daniel Mercer',
      wrongs: ['Owen Gallagher', 'Tariq Haddad', 'All three were the exact same height'],
      exp: 'Daniel Mercer (Suspect #1) is 6\'0" (183 cm), taller than Tariq Haddad (5\'11") and Owen Gallagher (5\'10").',
    },
    {
      sub: 'Memory — License Plate & Province',
      p: 'Which Canadian province issued license plate **KTR-492** on the associated silver sedan in Case #E-2026-884?',
      ans: 'British Columbia (BC)',
      wrongs: ['Alberta (AB)', 'Ontario (ON)', 'Saskatchewan (SK)'],
      exp: 'The plate header displayed CANADA · BC above KTR-492.',
    },
  ];
  extraLegacy.forEach((item, idx) => {
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: item.ans, rationale: `Correct — ${item.exp}`, isCorrect: true },
        ...item.wrongs.map((w) => ({ label: w, rationale: `Distractor — ${item.exp}`, isCorrect: false })),
      ],
      rng
    );
    if (tracker.add(item.p)) {
      questions.push({
        id: `q_rcmp_mem_leg_${idx + 1}`,
        examId: 'exam_rcmp_oea',
        sectionId: 'sec_rcmp_memory',
        exhibitId: 'rcmp_lineup_1',
        questionType: 'memory_recall',
        competencyTag: 'Memory Quotient',
        subSkillTag: item.sub,
        prompt: item.p,
        visualData: null,
        options,
        correctAnswer,
        explanation: item.exp,
        distractorRationales,
        difficulty: 2,
        targetSeconds: 35,
        sortOrder: startOrder + questions.length,
      });
    }
  });

  // 19 Brand-New Dynamic Visual BOLO Exhibits (rcmp_ex_02 .. rcmp_ex_20) × 8 recall Qs each = 152 Qs
  const divisions = ['Division E (BC)', 'Division K (AB)', 'Division F (SK)', 'Division D (MB)', 'Division H (NS)', 'Division J (NB)', 'Division O (ON)', 'Division C (QC)'];
  const heights = ['5\'7" (170 cm)', '5\'9" (175 cm)', '5\'11" (180 cm)', '6\'1" (185 cm)', '6\'2" (188 cm)'];
  const objects = ['Carrying black duffel bag', 'Holding silver wrench', 'Carrying red toolbox', 'Wearing blue watch', 'Carrying yellow backpack', 'Holding orange radio'];

  for (let ex = 2; ex <= 20; ex++) {
    const exId = `rcmp_ex_${String(ex).padStart(2, '0')}`;
    const div = divisions[ex % divisions.length];
    const caseNum = `CASE #${div[9]}-2026-${310 + ex * 19}`;

    const sNames = [0, 1, 2].map((k) => `${FIRST_NAMES[(ex * 3 + k) % FIRST_NAMES.length]} ${LAST_NAMES[(ex * 3 + k + 5) % LAST_NAMES.length]}`);
    const sJackets = shuffle(JACKETS, rng).slice(0, 3);
    const sHats = shuffle(HATS, rng).slice(0, 3);
    const sMarks = shuffle(MARKS, rng).slice(0, 3);
    const sHeights = shuffle(heights, rng).slice(0, 3);
    const sObjs = shuffle(objects, rng).slice(0, 3);

    const suspects = [0, 1, 2].map((k) => ({
      number: k + 1,
      name: sNames[k],
      height: sHeights[k],
      hairColor: HAIR_COLORS[(ex + k) % HAIR_COLORS.length],
      skinTone: SKIN_TONES[(ex + k * 2) % SKIN_TONES.length],
      hatColor: sHats[k][0],
      glasses: sMarks[k].glasses,
      beard: sMarks[k].beard,
      scarSide: sMarks[k].scarSide,
      jacketColor: sJackets[k][0],
      jacketLabel: sJackets[k][1],
      markLabel: sMarks[k].label,
      notes: [sHats[k][1], sObjs[k]],
    }));

    const veh = VEHICLES[ex % VEHICLES.length];
    const prov = PROVINCES[ex % PROVINCES.length];
    const plateLetters = 'BCDFGHJKLMNPQRSTVWXZ';
    const pL = `${plateLetters[(ex * 3) % 20]}${plateLetters[(ex * 5 + 2) % 20]}${plateLetters[(ex * 7 + 4) % 20]}`;
    const pN = String(140 + ex * 37);
    const plate = `${pL}-${pN}`;
    const seenHour = String((18 + ex) % 24).padStart(2, '0');
    const seenMin = String((ex * 7) % 60).padStart(2, '0');
    const hwy = HIGHWAYS[ex % HIGHWAYS.length];
    const lastSeen = `Last Seen: ${seenHour}:${seenMin} hrs — ${hwy}`;

    exhibits.push({
      id: exId,
      kind: 'mugshot_lineup',
      title: `RCMP ${div} — Suspect Lineup & Vehicle BOLO`,
      subtitle: 'Study faces, marks, outerwear, carried items, and vehicle plate carefully before the screen locks.',
      caseNumber: caseNum,
      cymbalsHint: 'Use CYMBALS (Color, Year/Body, Marks, License, Province) + Top-Down Person Scanning.',
      suspects,
      vehicle: {
        colorHex: veh[0],
        bodyLabel: veh[1],
        plateProvince: prov,
        plateNumber: plate,
        lastSeen,
      },
    });

    // 8 strictly fact-locked recall questions for this exact exhibit
    const wrongPlates = [
      `${plateLetters[(ex * 3 + 1) % 20]}${pL.slice(1)}-${pN}`,
      `${pL}-${Number(pN) + 12}`,
      `${pL[0]}${pL[2]}${pL[1]}-${pN}`,
    ];
    const wrongVehicles = VEHICLES.filter((v) => v[1] !== veh[1]).slice(0, 3).map((v) => v[1]);
    const wrongProvs = PROVINCES.filter((p) => p !== prov).slice(0, 3);
    const wrongHwys = HIGHWAYS.filter((h) => h !== hwy).slice(0, 3);

    const fileRef = caseNum.replace('CASE #', 'file ');
    const exQs = [
      {
        sub: 'Memory — Facial Marks & ID',
        prompt: `From the locked ${div} BOLO lineup (${fileRef}), which suspect had the distinguishing feature **"${suspects[0].markLabel}"**?`,
        ans: suspects[0].name,
        wrongs: [suspects[1].name, suspects[2].name, 'None of the three suspects'],
        exp: `${suspects[0].name} (Suspect #1) was listed with "${suspects[0].markLabel}".`,
      },
      {
        sub: 'Memory — Clothing & Outerwear',
        prompt: `In the ${div} BOLO lineup (${fileRef}), what outerwear was **${suspects[1].name}** (Suspect #2) wearing?`,
        ans: suspects[1].jacketLabel,
        wrongs: [suspects[0].jacketLabel, suspects[2].jacketLabel, 'White high-visibility vest'],
        exp: `${suspects[1].name} wore a ${suspects[1].jacketLabel}.`,
      },
      {
        sub: 'Memory — License Plate Recall',
        prompt: `For ${div} (${fileRef}), recall the exact alphanumeric **license plate number** displayed for the associated vehicle:`,
        ans: plate,
        wrongs: wrongPlates,
        exp: `The associated ${veh[1]} carried plate **${plate}** (${prov}).`,
      },
      {
        sub: 'Memory — Vehicle Description',
        prompt: `In ${div} (${fileRef}), what colour and body type was the associated BOLO vehicle linked to these suspects?`,
        ans: veh[1],
        wrongs: wrongVehicles,
        exp: `The vehicle strip showed a **${veh[1]}** with plate ${plate}.`,
      },
      {
        sub: 'Memory — Carried Items & Notes',
        prompt: `In the ${div} BOLO exhibit (${fileRef}), which suspect was noted as **"${suspects[2].notes[1]}"**?`,
        ans: suspects[2].name,
        wrongs: [suspects[0].name, suspects[1].name, 'Both Suspect #1 and Suspect #2'],
        exp: `Suspect #3, ${suspects[2].name}, was documented as "${suspects[2].notes[1]}".`,
      },
      {
        sub: 'Memory — Province & Jurisdiction',
        prompt: `On the suspect vehicle shown in ${div} (${fileRef}), which Canadian province appeared on the top header of the license plate?`,
        ans: prov,
        wrongs: wrongProvs,
        exp: `The license plate header explicitly read CANADA · ${prov}.`,
      },
      {
        sub: 'Memory — Last-Seen Timestamp & Corridor',
        prompt: `According to the ${div} vehicle strip (${fileRef}), where was the associated vehicle last observed at **${seenHour}:${seenMin} hrs**?`,
        ans: hwy,
        wrongs: wrongHwys,
        exp: `The BOLO reported the vehicle at ${seenHour}:${seenMin} hrs — ${hwy}.`,
      },
      {
        sub: 'Memory — Physical Height Comparison',
        prompt: `On the ${div} mugshot header (${fileRef}), what exact height was recorded for **${suspects[0].name}**?`,
        ans: suspects[0].height,
        wrongs: [suspects[1].height, suspects[2].height, '5\'5" (165 cm)'],
        exp: `Suspect #1 (${suspects[0].name}) was listed at **${suspects[0].height}**.`,
      },
    ];

    exQs.forEach((qItem, qIdx) => {
      if (!tracker.add(qItem.prompt)) return;
      const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
        [
          { label: qItem.ans, rationale: `Correct — ${qItem.exp}`, isCorrect: true },
          ...qItem.wrongs.map((w) => ({ label: w, rationale: `Memory distractor — ${qItem.exp}`, isCorrect: false })),
        ],
        rng
      );
      questions.push({
        id: `q_rcmp_m${String(ex).padStart(2, '0')}_${qIdx + 1}`,
        examId: 'exam_rcmp_oea',
        sectionId: 'sec_rcmp_memory',
        exhibitId: exId,
        questionType: 'memory_recall',
        competencyTag: 'Memory Quotient',
        subSkillTag: qItem.sub,
        prompt: qItem.prompt,
        visualData: null,
        options,
        correctAnswer,
        explanation: qItem.exp,
        distractorRationales,
        difficulty: qIdx % 3 === 0 ? 3 : 2,
        targetSeconds: 35,
        sortOrder: startOrder + questions.length,
      });
    });
  }

  return { exhibits, questions };
}

/**
 * Builds 19 new Alberta APCAT Pre-Test Study Booklets (apcat_ex_02 .. apcat_ex_20) × 10 recall MCQs = 190 Qs
 * + 6 more Qs on legacy apcat_booklet_1 + 50 Observation & Physical Feature Identification Qs = 246 new Stage 1 Qs
 * (plus 4 existing legacy booklet Qs = 250 Stage 1 APCAT Qs!)
 */
export function generateApcatBookletAndObservation(startOrder, rng, tracker) {
  const exhibits = [];
  const questions = [];

  // Keep Exhibit #1 identical to seeded apcat_booklet_1
  exhibits.push({
    id: 'apcat_booklet_1',
    kind: 'study_booklet',
    title: 'APCAT Pre-Test Briefing Booklet — District 4 (Calgary / Edmonton Format)',
    subtitle: 'Read carefully. No return access once the recall timer starts.',
    cymbalsHint: 'Chunk alphanumeric plates into pairs (BX-M8-041). Anchor each suspect surname to their jacket color and scar/tattoo.',
    cards: [
      {
        heading: 'BOLO #1 — Commercial Break-In Suspect',
        badge: 'HIGH PRIORITY',
        fields: [
          { label: 'Name / Alias', value: 'Marcus Vance ("Vinnie")' },
          { label: 'Physical', value: 'Male, 34 yrs, 6\'1" (185 cm), slender build, buzz-cut brown hair' },
          { label: 'Distinguishing Mark', value: '3 cm vertical scar below left cheekbone; silver hoop in right ear' },
          { label: 'Last Seen Wearing', value: 'Dark green parka with reflective cuffs, black cargo pants' },
        ],
      },
      {
        heading: 'Stolen Vehicle Watchlist (Alberta)',
        badge: 'VEHICLE ALERT',
        fields: [
          { label: 'Vehicle A', value: '2022 White Ford F-150 Crew Cab · Plate: BXM-8041 · Cracked rear tail-light (left)' },
          { label: 'Vehicle B', value: '2019 Red Honda Civic Sedan · Plate: CLG-3192 · Roof rack with black ski box' },
          { label: 'Last Sighting', value: 'Vehicle A spotted heading Eastbound on 17th Ave SE at 03:18 hrs' },
        ],
      },
      {
        heading: 'District 4 Patrol Directives & Timeline',
        badge: 'DIRECTIVE 4-B',
        fields: [
          { label: 'School Zone Hours', value: '07:30–17:00 hrs daily, strict 30 km/h speed limit' },
          { label: 'Incident #409', value: '02:45 hrs — Silent alarm triggered at Maple Leaf Pharmacy (412 Centre St)' },
          { label: 'Incident #410', value: '03:05 hrs — Witness reported two individuals loading blue duffle bags into pickup' },
          { label: 'Evidence Code', value: 'All narcotics or pharmacy narcotics seizures require Supervisor Sign-Off Form E-12' },
        ],
      },
    ],
  });

  // 6 additional recall Qs on legacy apcat_booklet_1 so Exhibit #1 has 10 full recall questions
  const legacyExtras = [
    ['Memory — Suspect Alias', 'In District 4 Briefing Booklet #1, what street alias was listed for suspect **Marcus Vance**?', '"Vinnie"', ['"Manny"', '"Vancey"', '"Marco"']],
    ['Memory — Suspect Physical', 'What exact age and build were documented for Marcus Vance in Booklet #1?', '34 yrs, slender build', ['29 yrs, heavy build', '38 yrs, athletic build', '31 yrs, stocky build']],
    ['Memory — Vehicle Watchlist', 'Which distinguishing accessory was noted on **Vehicle B (2019 Red Honda Civic, Plate CLG-3192)**?', 'Roof rack with black ski box', ['Cracked left rear tail-light', 'Silver bicycle carrier', 'Tinted windshield strip']],
    ['Memory — Patrol Timelines', 'At what exact time did the witness report two individuals loading blue duffle bags in **Incident #410**?', '03:05 hrs', ['02:45 hrs', '03:18 hrs', '03:30 hrs']],
    ['Memory — Patrol Directives', 'What exact street address was listed for **Maple Leaf Pharmacy** under Incident #409?', '412 Centre St', ['412 17th Ave SE', '1740 Centre St', '214 Jasper Ave']],
    ['Memory — Patrol Directives', 'During what hours is the District 4 **30 km/h School Zone** speed limit enforced daily?', '07:30–17:00 hrs', ['08:00–16:30 hrs', '07:00–18:00 hrs', '08:30–17:30 hrs']],
  ];
  legacyExtras.forEach(([sub, p, ans, wrongs], idx) => {
    if (!tracker.add(p)) return;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: ans, rationale: `Correct — explicitly documented in APCAT District 4 Briefing Booklet #1.`, isCorrect: true },
        ...wrongs.map((w) => ({ label: w, rationale: `Memory distractor — Booklet #1 specifies "${ans}".`, isCorrect: false })),
      ],
      rng
    );
    questions.push({
      id: `q_apcat_leg_${idx + 1}`,
      examId: 'exam_alberta_apcat',
      sectionId: 'sec_apcat_booklet',
      exhibitId: 'apcat_booklet_1',
      questionType: 'memory_recall',
      competencyTag: 'Memory & Observation',
      subSkillTag: sub,
      prompt: p,
      visualData: null,
      options,
      correctAnswer,
      explanation: `APCAT District 4 Study Booklet #1 specifies: **${ans}**.`,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 40,
      sortOrder: startOrder + questions.length,
    });
  });

  // 19 Brand-New Alberta District Study Booklets (apcat_ex_02 .. apcat_ex_20) × 10 recall Qs = 190 Qs
  const abCities = [
    ['Calgary — District 1', 'Stephen Ave SW', 'Macleod Trail'],
    ['Edmonton — Downtown Division', 'Jasper Ave NW', '109 Street NW'],
    ['Calgary — District 6', '16th Ave NW', 'Crowchild Trail'],
    ['Edmonton — West Division', 'Stony Plain Rd', '170 Street NW'],
    ['Red Deer — Central Beat', 'Gaetz Ave', '49th Street'],
    ['Lethbridge — South Sector', 'Mayor Magrath Dr', '3rd Ave S'],
    ['Medicine Hat — River Beat', 'Dunmore Rd SE', 'South Railway St'],
    ['Grande Prairie — Sector 2', '100 Avenue', 'Resources Rd'],
    ['Calgary — District 3', '32nd Ave NE', 'Deerfoot Trail'],
    ['Edmonton — Northeast Division', '118 Avenue NW', 'Fort Road'],
  ];
  const offences = ['Commercial Break & Enter', 'Catalytic Converter Theft', 'Armed Pharmacy Robbery', 'Vehicle Theft Ring', 'Copper Wire Mischief', 'Warehouse Fraud'];
  const forms = ['Form E-14', 'Form C-09', 'Form P-22', 'Form D-07', 'Form V-18', 'Form N-31', 'Form B-11'];
  const aliases = ['"Spike"', '"Red"', '"Doc"', '"Ace"', '"Slim"', '"Jax"', '"Kev"', '"Moose"', '"Taz"', '"Bram"', '"Rico"', '"Haze"', '"Chaz"', '"Colt"', '"Slick"', '"Gord"', '"Vex"', '"Dax"', '"Buck"'];
  const vehAModels = ['2023 Black RAM 1500', '2021 Grey Toyota Tacoma', '2020 Blue Ford Explorer', '2024 White GMC Sierra', '2018 Silver Dodge Caravan', '2022 Red Jeep Wrangler'];
  const vehBModels = ['2019 Silver Hyundai Elantra', '2021 White Subaru Outback', '2020 Dark Green Kia Sportage', '2017 Black Mazda CX-5', '2022 Blue Honda CR-V', '2018 Charcoal Nissan Rogue'];
  const vehFlaws = ['Missing front licence bracket', 'Dented rear passenger door', 'Cracked windshield (right side)', 'Yellow bumper sticker on tailgate', 'Black steel spare tire on front left', 'Broken roof antenna'];

  for (let ex = 2; ex <= 20; ex++) {
    const exId = `apcat_ex_${String(ex).padStart(2, '0')}`;
    const [district, road1, road2] = abCities[ex % abCities.length];
    const suspectName = `${FIRST_NAMES[(ex * 2 + 11) % FIRST_NAMES.length]} ${LAST_NAMES[(ex * 3 + 17) % LAST_NAMES.length]}`;
    const alias = aliases[ex - 2];
    const age = 24 + ((ex * 3) % 21);
    const height = ['5\'8" (173 cm)', '5\'10" (178 cm)', '6\'0" (183 cm)', '6\'2" (188 cm)'][ex % 4];
    const mark = MARKS[ex % MARKS.length].label;
    const jacket = JACKETS[(ex * 2) % JACKETS.length][1];
    const offence = offences[ex % offences.length];
    const vehA = vehAModels[ex % vehAModels.length];
    const vehB = vehBModels[(ex + 1) % vehBModels.length];
    const flawA = vehFlaws[ex % vehFlaws.length];
    const flawB = vehFlaws[(ex + 3) % vehFlaws.length];
    const pA = `AB${String.fromCharCode(65 + (ex % 20))}-${4100 + ex * 113}`;
    const pB = `CF${String.fromCharCode(66 + ((ex * 2) % 19))}-${2200 + ex * 97}`;
    const alarmHr = String((1 + (ex % 5))).padStart(2, '0');
    const alarmMin = String((10 + ex * 3) % 55).padStart(2, '0');
    const sightMin = String((Number(alarmMin) + 17) % 60).padStart(2, '0');
    const sightHr = Number(alarmMin) + 17 >= 60 ? String(Number(alarmHr) + 1).padStart(2, '0') : alarmHr;
    const storeAddr = `${200 + ex * 35} ${road1}`;
    const formCode = forms[ex % forms.length];
    const dirCode = `DIRECTIVE ${ex}-A`;
    const speedLim = ex % 2 === 0 ? '30 km/h (07:30–21:00 playground zone)' : '40 km/h (residential neighbourhood zone)';

    exhibits.push({
      id: exId,
      kind: 'study_booklet',
      title: `APCAT Pre-Test Briefing Booklet #${ex} — ${district}`,
      subtitle: 'Memorize suspect identifiers, Alberta licence plates, locations, times, and policy codes before confiscation.',
      cymbalsHint: `Anchor ${suspectName} (${alias}) → ${jacket}; chunk plates ${pA} & ${pB}; lock times ${alarmHr}:${alarmMin} & ${sightHr}:${sightMin}.`,
      cards: [
        {
          heading: `BOLO #${ex} — ${offence} Suspect`,
          badge: 'HIGH PRIORITY',
          fields: [
            { label: 'Name / Alias', value: `${suspectName} (${alias})` },
            { label: 'Physical', value: `Age ${age}, ${height}, medium build` },
            { label: 'Distinguishing Mark', value: mark },
            { label: 'Last Seen Wearing', value: jacket },
          ],
        },
        {
          heading: 'Alberta Stolen Vehicle Watchlist',
          badge: 'VEHICLE ALERT',
          fields: [
            { label: 'Vehicle A', value: `${vehA} · Plate: ${pA} · ${flawA}` },
            { label: 'Vehicle B', value: `${vehB} · Plate: ${pB} · ${flawB}` },
            { label: 'Last Sighting', value: `Vehicle A spotted heading Northbound on ${road2} at ${sightHr}:${sightMin} hrs` },
          ],
        },
        {
          heading: `${district} Patrol Directives`,
          badge: dirCode,
          fields: [
            { label: 'Zone Speed Directive', value: speedLim },
            { label: `Incident #${500 + ex}`, value: `${alarmHr}:${alarmMin} hrs — Forced entry alarm at ${storeAddr}` },
            { label: 'Wanted Offence', value: offence },
            { label: 'Mandatory Form', value: `Seized tools or electronics require ${formCode} Supervisor Sign-Off` },
          ],
        },
      ],
    });

    const exQs = [
      ['Memory — Suspect Alias', `In Briefing Booklet #${ex} (${district}), what street alias was documented for suspect **${suspectName}**?`, alias, aliases.filter((a) => a !== alias).slice(0, 3)],
      ['Memory — Suspect Age & Height', `From Briefing Booklet #${ex} (${district}), which physical profile matched **${suspectName}**?`, `Age ${age}, ${height}`, [`Age ${age + 5}, ${height}`, `Age ${age - 3}, 5'6" (168 cm)`, `Age ${age + 2}, 6'4" (193 cm)`]],
      ['Memory — Distinguishing Mark', `According to Briefing Booklet #${ex} (${district}), what specific distinguishing mark was recorded for **${suspectName}**?`, mark, MARKS.filter((m) => m.label !== mark).slice(0, 3).map((m) => m.label)],
      ['Memory — Clothing', `In Briefing Booklet #${ex} (${district}), what outerwear was **${suspectName}** last seen wearing?`, jacket, JACKETS.filter((j) => j[1] !== jacket).slice(0, 3).map((j) => j[1])],
      ['Memory — Licence Plate A', `From the stolen vehicle watchlist in Briefing Booklet #${ex} (${district}), recall the exact Alberta licence plate number for **Vehicle A (${vehA})**:`, pA, [pB, `${pA.slice(0, 4)}${4111 + ex * 113}`, `ABZ-${4100 + ex * 113}`]],
      ['Memory — Vehicle Damage', `In Briefing Booklet #${ex} (${district}), which identifying defect or feature marked **Vehicle A (${vehA})**?`, flawA, [flawB, ...vehFlaws.filter((f) => f !== flawA && f !== flawB).slice(0, 2)]],
      ['Memory — Licence Plate B', `In Briefing Booklet #${ex} (${district}), what exact licence plate belonged to **Vehicle B (${vehB})**?`, pB, [pA, `${pB.slice(0, 4)}${2215 + ex * 97}`, `CFT-${2200 + ex * 97}`]],
      ['Memory — Timelines', `According to Briefing Booklet #${ex} (${district}), at what exact time did the forced-entry alarm activate at **${storeAddr}**?`, `${alarmHr}:${alarmMin} hrs`, [`${sightHr}:${sightMin} hrs`, `${alarmHr}:${String((Number(alarmMin) + 8) % 60).padStart(2, '0')} hrs`, `00:${alarmMin} hrs`]],
      ['Memory — Offence Type', `In Briefing Booklet #${ex} (${district}), for which primary offence was **${suspectName}** listed on BOLO #${ex}?`, offence, offences.filter((o) => o !== offence).slice(0, 3)],
      ['Memory — Evidence Form Code', `In Briefing Booklet #${ex} (${district}), which mandatory Supervisor Sign-Off form was specified for seized tools or electronics under **${dirCode}**?`, formCode, forms.filter((f) => f !== formCode).slice(0, 3)],
    ];

    exQs.forEach(([sub, p, ans, wrongs], qIdx) => {
      if (!tracker.add(p)) return;
      const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
        [
          { label: ans, rationale: `Correct — matches APCAT Briefing Booklet #${ex}.`, isCorrect: true },
          ...wrongs.map((w) => ({ label: w, rationale: `Recall distractor — Booklet #${ex} recorded "${ans}".`, isCorrect: false })),
        ],
        rng
      );
      questions.push({
        id: `q_apcat_b${String(ex).padStart(2, '0')}_${qIdx + 1}`,
        examId: 'exam_alberta_apcat',
        sectionId: 'sec_apcat_booklet',
        exhibitId: exId,
        questionType: 'memory_recall',
        competencyTag: 'Memory & Observation',
        subSkillTag: sub,
        prompt: p,
        visualData: null,
        options,
        correctAnswer,
        explanation: `From APCAT Study Booklet #${ex} (${district}), the exact recorded detail is **${ans}**.`,
        distractorRationales,
        difficulty: qIdx % 3 === 0 ? 3 : 2,
        targetSeconds: 42,
        sortOrder: startOrder + questions.length,
      });
    });
  }

  return { exhibits, questions };
}

/**
 * Builds 19 new BC ETHOS Play-Once 4-Frame CCTV Storyboards (ethos_ex_02 .. ethos_ex_20) × 10 recall MCQs = 190 Qs
 * + 6 extra recall Qs on legacy ethos_scene_1 = 196 new Module 1 Qs (plus 4 legacy seeded = 200 Module 1 Qs!)
 */
export function generateEthosStoryboardsAndQuestions(startOrder, rng, tracker) {
  const exhibits = [];
  const questions = [];

  // Keep Exhibit #1 identical to legacy ethos_scene_1
  exhibits.push({
    id: 'ethos_scene_1',
    kind: 'play_once_storyboard',
    title: 'ETHOS Module 1 — Pacific Corner Mart Armed Robbery (Play-Once Feed)',
    subtitle: 'BOLO Bulletin: Watch for suspect Devon Krell (age 29, red beanie, sleeve tattoo on left forearm) linked to grey Mazda 3 hatchback (Plate: BC-742-KMV).',
    cymbalsHint: 'Track 4 anchors across frames: Exact Timestamp (21:42–21:44) · Clothing/Hand Used · Item Stolen · Escape Compass Direction & Vehicle.',
    frames: [
      { timestamp: '21:42:08', caption: 'Suspect enters Pacific Corner Mart through south glass doors wearing a burgundy hoodie (hood up), black surgical mask, and white running shoes.', sceneKey: 'ethos_frame_1', durationSec: 9 },
      { timestamp: '21:42:34', caption: 'Suspect approaches counter, displays a black crowbar in his LEFT hand, and demands cash from Clerk #2 while knocking over a yellow wet-floor cone.', sceneKey: 'ethos_frame_2', durationSec: 9 },
      { timestamp: '21:43:12', caption: 'Clerk places $420 in bills into a blue reusable grocery tote. Suspect’s sleeve pulls back, exposing a compass tattoo on his left wrist.', sceneKey: 'ethos_frame_3', durationSec: 9 },
      { timestamp: '21:43:51', caption: 'Suspect flees WEST down Oak Lane and enters the passenger side of a waiting silver hatchback (Plate: BC-742-KMV) with a broken right headlight.', sceneKey: 'ethos_frame_4', durationSec: 9 },
    ],
  });

  // 6 additional recall questions on legacy ethos_scene_1 so Exhibit #1 has 10 total Qs
  const ethosLegacyExtras = [
    ['Memory — Entry Details', 'In the Pacific Corner Mart CCTV feed (21:42:08), through which entrance doors did the suspect enter and what footwear were they wearing?', 'South glass doors · White running shoes', ['North alley door · Black boots', 'East side entrance · Grey sneakers', 'South glass doors · Red high-tops']],
    ['Memory — Scene Disturbance', 'What store safety item did the suspect knock over while demanding cash from Clerk #2?', 'A yellow wet-floor cone', ['A stainless-steel coffee urn', 'A red fire extinguisher', 'A glass newspaper rack']],
    ['Memory — Stolen Cash & Container', 'How much cash was placed into what colour container at 21:43:12?', '$420 in bills into a blue reusable grocery tote', ['$240 in bills into a black duffel bag', '$420 in coins into a green backpack', '$520 in bills into a red shopping basket']],
    ['Memory — Suspect Tattoo', 'What exact tattoo became visible on the suspect’s **left wrist** when his sleeve pulled back?', 'A compass tattoo', ['An anchor tattoo', 'A barbed-wire band', 'A crescent moon']],
    ['Memory — Escape Direction & Seat', 'In which compass direction did the suspect flee down Oak Lane, and which side of the waiting vehicle did they enter?', 'WEST · Passenger side', ['EAST · Driver side', 'WEST · Driver side', 'NORTH · Rear hatchback']],
    ['Memory — Vehicle Defect', 'What mechanical/lighting defect was visible on the waiting silver hatchback (BC-742-KMV)?', 'Broken right headlight', ['Flat rear left tire', 'Missing front grille', 'Shattered rear windshield']],
  ];
  ethosLegacyExtras.forEach(([sub, p, ans, wrongs], idx) => {
    if (!tracker.add(p)) return;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: ans, rationale: `Correct — observed directly in the Pacific Corner Mart Play-Once CCTV feed.`, isCorrect: true },
        ...wrongs.map((w) => ({ label: w, rationale: `Observation distractor — the feed showed "${ans}".`, isCorrect: false })),
      ],
      rng
    );
    questions.push({
      id: `q_ethos_leg_${idx + 1}`,
      examId: 'exam_bc_ethos',
      sectionId: 'sec_ethos_mod1',
      exhibitId: 'ethos_scene_1',
      questionType: 'memory_recall',
      competencyTag: 'Memory & Observation',
      subSkillTag: sub,
      prompt: p,
      visualData: null,
      options,
      correctAnswer,
      explanation: `Pacific Corner Mart Play-Once CCTV Feed recorded: **${ans}**.`,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 40,
      sortOrder: startOrder + questions.length,
    });
  });

  // 19 Brand-New BC Municipal Play-Once 4-Frame Storyboards (ethos_ex_02 .. ethos_ex_20) × 10 recall Qs = 190 Qs
  const venues = [
    ['VPD CAM-07 · KITSILANO PHARMACY', 'West 4th Ave, Vancouver'],
    ['SPS CAM-14 · NEWTON TRANSIT PLAZA', 'King George Blvd, Surrey'],
    ['VICPD CAM-03 · INNER HARBOUR JEWELLERS', 'Government St, Victoria'],
    ['DPD CAM-09 · LADNER HARDWARE', '48th Ave, Delta'],
    ['NWPD CAM-05 · COLUMBIA SKYTRAIN MART', 'Columbia St, New Westminster'],
    ['WVPD CAM-02 · AMBLESIDE COFFEE ROASTERS', 'Marine Dr, West Vancouver'],
    ['ABBYPD CAM-11 · SEVENOAKS ELECTRONICS', 'South Fraser Way, Abbotsford'],
    ['SPD CAM-06 · UPTOWN BIKE DEPOT', 'Blanshard St, Saanich'],
    ['PMPD CAM-04 · ST. JOHNS EXPRESS', 'St. Johns St, Port Moody'],
    ['MVTP CAM-12 · COMMERCIAL-BROADWAY CONCOURSE', 'East Broadway, Vancouver'],
  ];
  const doors = ['north glass entrance', 'west alley service door', 'east corner entrance', 'south sliding doors'];
  const outfits = [
    ['navy rain jacket', 'neon yellow sneakers'],
    ['forest-green hoodie', 'brown work boots'],
    ['charcoal bomber jacket', 'white canvas shoes'],
    ['maroon track jacket', 'black hiking boots'],
    ['slate utility vest', 'grey running shoes'],
  ];
  const tools = ['silver pry bar', 'black bolt cutters', 'red-handled hammer', 'metal pipe', 'collapsible baton'];
  const hands = ['LEFT hand', 'RIGHT hand'];
  const bags = ['yellow waterproof duffel', 'black canvas messenger bag', 'green insulated courier bag', 'navy gym sack', 'red reusable tote'];
  const tattoos = ['eagle tattoo on right forearm', 'anchor tattoo on left wrist', 'barcode tattoo behind left ear', 'star tattoo on right hand', 'mountain-range tattoo on left forearm'];
  const escapeDirs = ['NORTHBOUND', 'EASTBOUND', 'SOUTHBOUND', 'WESTBOUND'];
  const defects = ['cracked left taillight', 'missing rear bumper trim', 'broken passenger mirror', 'dented sliding side door', 'burned-out left headlight'];

  for (let ex = 2; ex <= 20; ex++) {
    const exId = `ethos_ex_${String(ex).padStart(2, '0')}`;
    const [camName, venueAddr] = venues[ex % venues.length];
    const boloName = `${FIRST_NAMES[(ex * 3 + 7) % FIRST_NAMES.length]} ${LAST_NAMES[(ex * 2 + 23) % LAST_NAMES.length]}`;
    const boloAge = 22 + ((ex * 5) % 19);
    const door = doors[ex % doors.length];
    const [topWear, shoes] = outfits[ex % outfits.length];
    const tool = tools[ex % tools.length];
    const hand = hands[ex % 2];
    const cash = 280 + ex * 45;
    const bag = bags[ex % bags.length];
    const tattoo = tattoos[ex % tattoos.length];
    const escDir = escapeDirs[ex % escapeDirs.length];
    const seatSide = ex % 2 === 0 ? 'driver side' : 'passenger side';
    const veh = VEHICLES[(ex + 2) % VEHICLES.length][1];
    const defect = defects[ex % defects.length];
    const plate = `BC-${310 + ex * 27}-${String.fromCharCode(65 + (ex % 20))}${String.fromCharCode(68 + (ex % 18))}${String.fromCharCode(71 + (ex % 15))}`;
    const baseHr = String((19 + (ex % 5)) % 24).padStart(2, '0');
    const baseMin = String(10 + (ex * 2) % 44).padStart(2, '0');
    const nextMin = String((Number(baseMin) + 1) % 60).padStart(2, '0');
    const t1 = `${baseHr}:${baseMin}:06`;
    const t2 = `${baseHr}:${baseMin}:31`;
    const t3 = `${baseHr}:${nextMin}:09`;
    const t4 = `${baseHr}:${nextMin}:44`;
    const clerkNum = (ex % 3) + 1;

    exhibits.push({
      id: exId,
      kind: 'play_once_storyboard',
      title: `ETHOS Module 1 Case #${ex} — ${camName.split('·')[1]?.trim() || camName}`,
      subtitle: `BOLO Bulletin: Suspect ${boloName} (age ${boloAge}) linked to ${veh} (Plate: ${plate}) near ${venueAddr}.`,
      cymbalsHint: `Lock 4 visual anchors: Entry (${door}, ${topWear}), Action (${tool} in ${hand}), Loot ($${cash} in ${bag} + ${tattoo}), Escape (${escDir}, ${plate}, ${defect}).`,
      frames: [
        {
          timestamp: t1,
          sceneKey: `${exId}_f1`,
          durationSec: 9,
          cameraLabel: `${camName} · FRAME 1/4`,
          badgeText: 'ENTRY DETECTED',
          accentColor: '#1E3A8A',
          detailChips: [`DOOR: ${door.toUpperCase()}`, `TOP: ${topWear.toUpperCase()}`, `SHOES: ${shoes.toUpperCase()}`],
          caption: `At ${t1}, suspect enters through the ${door} wearing a ${topWear}, black face covering, and ${shoes}.`,
        },
        {
          timestamp: t2,
          sceneKey: `${exId}_f2`,
          durationSec: 9,
          cameraLabel: `${camName} · FRAME 2/4`,
          badgeText: 'CONFRONTATION AT COUNTER',
          accentColor: '#B4232C',
          detailChips: [`HAND: ${hand.toUpperCase()}`, `OBJECT: ${tool.toUpperCase()}`, `CLERK #${clerkNum}`],
          caption: `At ${t2}, suspect confronts Clerk #${clerkNum} while brandishing a ${tool} in their ${hand} and tipping over a countertop display tray.`,
        },
        {
          timestamp: t3,
          sceneKey: `${exId}_f3`,
          durationSec: 9,
          cameraLabel: `${camName} · FRAME 3/4`,
          badgeText: 'PROPERTY TAKEN + MARK EXPOSED',
          accentColor: '#92400E',
          detailChips: [`CASH: $${cash} CAD`, `BAG: ${bag.toUpperCase()}`, `MARK: ${tattoo.toUpperCase()}`],
          caption: `At ${t3}, Clerk #${clerkNum} loads $${cash} CAD into a ${bag}. Suspect’s sleeve shifts, clearly revealing a ${tattoo}.`,
        },
        {
          timestamp: t4,
          sceneKey: `${exId}_f4`,
          durationSec: 9,
          cameraLabel: `${camName} · FRAME 4/4`,
          badgeText: 'VEHICLE ESCAPE',
          accentColor: '#0F766E',
          detailChips: [`FLEES: ${escDir}`, `PLATE: ${plate}`, `DEFECT: ${defect.toUpperCase()}`],
          caption: `At ${t4}, suspect runs ${escDir} out the exit and enters the ${seatSide} of a waiting ${veh} (Plate: ${plate}) with a ${defect}.`,
        },
      ],
    });

    const venueShort = camName.split('·')[1]?.trim() || camName;
    const exQs = [
      ['Memory — BOLO Bulletin ID', `Before the ${venueShort} CCTV feed (Incident ${ex}), which suspect name and age were listed on the BOLO bulletin?`, `${boloName} (age ${boloAge})`, [`${boloName} (age ${boloAge + 6})`, `${FIRST_NAMES[(ex + 1) % 30]} ${LAST_NAMES[(ex + 4) % 30]} (age ${boloAge})`, `Devon Krell (age 29)`]],
      ['Memory — Point of Entry', `In the ${venueShort} CCTV feed (Incident ${ex}, ${t1}), through which entrance did the suspect enter?`, door, doors.filter((d) => d !== door)],
      ['Memory — Clothing & Footwear', `In the ${venueShort} CCTV feed (Incident ${ex}), what combination of outerwear and footwear did the suspect wear on camera?`, `${topWear} and ${shoes}`, outfits.filter((o) => o[0] !== topWear).slice(0, 3).map((o) => `${o[0]} and ${o[1]}`)],
      ['Memory — Weapon & Dominant Hand', `During the ${venueShort} counter confrontation (Incident ${ex}, ${t2}), which object did the suspect display, and in which hand?`, `${tool} in the ${hand}`, [`${tool} in the ${hand === 'LEFT hand' ? 'RIGHT hand' : 'LEFT hand'}`, `${tools[(ex + 1) % tools.length]} in the ${hand}`, `${tools[(ex + 2) % tools.length]} in both hands`]],
      ['Memory — Cash Amount Stolen', `In the ${venueShort} CCTV feed (Incident ${ex}, ${t3}), how much cash did Clerk #${clerkNum} place into the suspect’s bag?`, `$${cash} CAD`, [`$${cash + 60} CAD`, `$${cash - 50} CAD`, `$${cash + 120} CAD`]],
      ['Memory — Container Colour', `In the ${venueShort} robbery feed (Incident ${ex}), into what exact bag or container was the stolen cash placed?`, bag, bags.filter((b) => b !== bag).slice(0, 3)],
      ['Memory — Identifying Mark', `In the ${venueShort} CCTV feed (Incident ${ex}, ${t3}), what distinct tattoo became visible when the suspect’s sleeve shifted?`, tattoo, tattoos.filter((t) => t !== tattoo).slice(0, 3)],
      ['Memory — Escape Compass Vector', `At the end of the ${venueShort} CCTV feed (Incident ${ex}, ${t4}), in which compass direction did the suspect flee?`, escDir, escapeDirs.filter((d) => d !== escDir)],
      ['Memory — Vehicle Licence Plate', `From the ${venueShort} escape frame (Incident ${ex}), recall the exact BC licence plate captured on the waiting vehicle:`, plate, [`BC-${310 + ex * 27 + 15}-${plate.slice(-3)}`, `BC-${310 + ex * 27}-XKM`, `BC-742-KMV`]],
      ['Memory — Vehicle Defect & Entry Side', `In the ${venueShort} escape frame (Incident ${ex}), which side of the ${veh} did the suspect enter, and what vehicle defect was visible?`, `${seatSide} · ${defect}`, [`${seatSide === 'driver side' ? 'passenger side' : 'driver side'} · ${defect}`, `${seatSide} · ${defects[(ex + 1) % defects.length]}`, `rear tailgate · ${defects[(ex + 2) % defects.length]}`]],
    ];

    exQs.forEach(([sub, p, ans, wrongs], qIdx) => {
      if (!tracker.add(p)) return;
      const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
        [
          { label: ans, rationale: `Correct — directly captured on ETHOS Case #${ex} Play-Once CCTV feed.`, isCorrect: true },
          ...wrongs.map((w) => ({ label: w, rationale: `Observation distractor — the feed recorded "${ans}".`, isCorrect: false })),
        ],
        rng
      );
      questions.push({
        id: `q_ethos_m${String(ex).padStart(2, '0')}_${qIdx + 1}`,
        examId: 'exam_bc_ethos',
        sectionId: 'sec_ethos_mod1',
        exhibitId: exId,
        questionType: 'memory_recall',
        competencyTag: 'Memory & Observation',
        subSkillTag: sub,
        prompt: p,
        visualData: null,
        options,
        correctAnswer,
        explanation: `ETHOS Case #${ex} Play-Once Feed (${camName}) recorded: **${ans}**.`,
        distractorRationales,
        difficulty: qIdx % 3 === 0 ? 3 : 2,
        targetSeconds: 42,
        sortOrder: startOrder + questions.length,
      });
    });
  }

  return { exhibits, questions };
}
