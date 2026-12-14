// High-Signal Canadian Operational Scenarios:
// OACP Patrol SJT, CBSA Analytical Triage & Client Service, RCMP Business Reasoning & Workstyle,
// Alberta APCAT Judgement/Priority Ordering & Observation ID, and BC ETHOS Reading Comprehension
import { buildShuffledMcq, shuffle } from './utils.mjs';

const CANADIAN_DIVISIONS = [
  'Toronto West Patrol', 'Ottawa East Beat', 'Peel North Division', 'York Central Unit',
  'Hamilton Mountain Beat', 'London Core Patrol', 'Waterloo South Division', 'Halton Harbour Beat',
  'Durham Lakeside Sector', 'Windsor River Unit', 'Niagara Falls Patrol', 'Kingston Civic Beat',
  'Saskatoon Central SIGMA', 'Regina North Patrol', 'Thunder Bay South Unit', 'Sudbury Valley Beat',
];

const CBSA_PORTS = [
  'Pearson International Terminal 1', 'Vancouver International Arrivals', 'Montréal-Trudeau Customs Hall',
  'Ambassador Bridge Commercial Plaza', 'Peace Bridge Fort Erie', 'Pacific Highway Surrey Crossing',
  'Queenston-Lewiston Bridge', 'Lacolle Highway 15 Port', 'Coutts Alberta Land Crossing',
  'Emerson Manitoba Crossing', 'Halifax Seaport Terminal', 'Calgary International Arrivals',
  'Edmonton International Customs', 'Blue Water Bridge Sarnia', 'Thousand Islands Bridge',
  'Douglas Peace Arch Crossing',
];

const ALBERTA_SECTORS = [
  'Calgary District 1 (Beltline)', 'Calgary District 4 (North)', 'Calgary District 6 (South)',
  'Edmonton Downtown Division', 'Edmonton West Division', 'Edmonton Northeast Division',
  'Red Deer Central Beat', 'Lethbridge West Sector', 'Medicine Hat North Beat',
  'Grande Prairie Core Patrol', 'St. Albert Patrol Zone', 'Airdrie Community Sector',
];

const BC_AGENCIES = [
  'Vancouver Police District 2', 'Surrey Police Service Central', 'Victoria Police Downtown Beat',
  'Delta Police Ladner Sector', 'New Westminster Columbia Beat', 'West Vancouver Ambleside Patrol',
  'Saanich Quadra Sector', 'Abbotsford Clearbrook Unit', 'Port Moody Inlet Patrol',
  'Metro Vancouver Transit Police', 'Oak Bay Village Beat', 'Central Saanich Patrol',
];

/**
 * 1. OACP Section B — Police Problem Solving & Ethical Accountability SJT
 */
export function generateOacpSjtQuestions(count, startOrder, rng, tracker) {
  const results = [];
  const scenarios = [
    (i, div) => ({
      subSkill: 'Scene Safety & Traffic Triage',
      prompt: `On patrol in ${div}, you arrive first at a ${i % 2 === 0 ? 'three-vehicle collision' : 'disabled delivery van'} blocking two active lanes on a snowy ${60 + (i % 3) * 10} km/h arterial road at ${['17:15', '18:30', '19:45', '20:10'][i % 4]}. Two motorists are arguing loudly on the live asphalt while approaching traffic brakes sharply. What is your FIRST priority?`,
      explanation: 'Immediate life safety and hazard shielding always precede enforcement or witness interviews in live traffic.',
      entries: [
        { label: 'Position your cruiser upstream with emergency lights to shield the lane, calm the motorists, and guide them safely behind the curb.', rationale: 'Correct — prevents a fatal secondary collision and de-escalates conflict immediately.', isCorrect: true },
        { label: 'Demand driver’s licences and insurance slips in the middle lane to determine fault quickly.', rationale: 'Leaves everyone exposed to oncoming winter traffic.', isCorrect: false },
        { label: 'Walk down the shoulder to interview witnesses in parked cars first.', rationale: 'Ignores the immediate collision risk to the arguing motorists.', isCorrect: false },
        { label: 'Wait inside your parked cruiser until a tow truck clears the roadway.', rationale: 'Fails immediate duty to protect civilian life in a hazardous live lane.', isCorrect: false },
      ],
    }),
    (i, div) => ({
      subSkill: 'Mental Health & Crisis De-Escalation',
      prompt: `In ${div}, you are dispatched at ${['09:20', '11:45', '14:15', '16:50'][i % 4]} to a public ${['library atrium', 'transit concourse', 'community centre lobby', 'shopping plaza bench'][i % 4]} where an unarmed individual in visible distress is pacing, muttering about being followed, and clutching a heavy backpack. Bystanders have backed away. What is the most effective initial approach?`,
      explanation: 'Calm distance, non-threatening posture, a single steady voice, and requesting mobile crisis/EMS support maximize safe resolution.',
      entries: [
        { label: 'Maintain safe reaction distance, use a calm low voice with one officer speaking, clear bystanders discreetly, and request mobile crisis/EMS backup.', rationale: 'Correct — follows Canadian police de-escalation and mental-health crisis best practices.', isCorrect: true },
        { label: 'Rush in immediately with raised commands to grab the backpack before the person speaks.', rationale: 'Unnecessary physical escalation that sharply elevates panic and injury risk.', isCorrect: false },
        { label: 'Tell bystanders to surround the individual so they cannot walk away.', rationale: 'Endangers untrained civilians and escalates feelings of being trapped.', isCorrect: false },
        { label: 'Inform dispatch that no crime occurred and clear the scene without checking welfare.', rationale: 'Abandons a vulnerable person in crisis and neglects public-safety duty of care.', isCorrect: false },
      ],
    }),
    (i, div) => ({
      subSkill: 'Domestic Welfare & Duty of Care',
      prompt: `While responding to a ${['21:10', '22:35', '23:50', '01:15'][i % 4]} 911 hang-up in ${div} at a ${['semi-detached home', 'third-floor apartment', 'townhouse unit', 'basement suite'][i % 4]}, a resident cracks the door slightly and insists "my phone pocket-dialled," yet you see a freshly overturned chair, a red mark on their partner’s cheek down the hall, and muffled sobbing. How should you proceed?`,
      explanation: 'Clear objective distress indicators obligate officers to verify the physical safety of everyone inside separately before clearing the call.',
      entries: [
        { label: 'Calmly explain that the 911 hang-up and visible signs of distress require verifying everyone’s safety, request backup, and speak to each occupant separately.', rationale: 'Correct — fulfills legal duty to protect life and allows safe private disclosure.', isCorrect: true },
        { label: 'Accept the pocket-dial explanation and leave immediately to respect privacy.', rationale: 'Dangerous failure of duty of care despite clear red flags.', isCorrect: false },
        { label: 'Question both occupants together in the narrow doorway so they can confirm each other’s story.', rationale: 'Interviewing an intimidation victim beside an aggressor prevents candid reporting.', isCorrect: false },
        { label: 'Leave a business card under the door mat and follow up by phone tomorrow.', rationale: 'Fails to address immediate risk of harm.', isCorrect: false },
      ],
    }),
    (i, div) => ({
      subSkill: 'Evidence Continuity & Officer Integrity',
      prompt: `After a shift in ${div}, while logging seized ${['smartphones', 'counterfeit bills', 'break-in tools', 'jewellery exhibits'][i % 4]}, you discover you transposed two digits of the occurrence number on Seal Tag #${(i % 9) + 2}. Nobody else has seen the bag yet. What is the ONLY proper course of action?`,
      explanation: 'Transparent, documented correction under supervisor oversight preserves legal chain of custody and officer credibility in court.',
      entries: [
        { label: 'Notify your shift supervisor promptly, follow policy to correct and initial the clerical error transparently, and record the correction in your duty notes.', rationale: 'Correct — maintains full court-admissible continuity and ethical integrity.', isCorrect: true },
        { label: 'Black out the incorrect digits completely with permanent marker so nobody notices.', rationale: 'Destroying original markings violates continuity standards and appears like tampering.', isCorrect: false },
        { label: 'Leave the mistyped number unchanged because the suspect’s name is already on the file.', rationale: 'Unfixed exhibit discrepancies can cause crucial evidence to be excluded at trial.', isCorrect: false },
        { label: 'Transfer the items into an unsealed envelope and ask a junior officer to re-sign it.', rationale: 'Breaks continuity and falsifies the exhibit handler record.', isCorrect: false },
      ],
    }),
    (i, div) => ({
      subSkill: 'Impartiality & Conflict of Interest',
      prompt: `During a speed stop in ${div} along a ${['residential school zone', 'rural highway', 'downtown avenue', 'parkway ramp'][i % 4]}, you recognize the driver as ${['your brother-in-law’s business partner', 'your former minor-hockey coach', 'a close family neighbour', 'a friend from college'][i % 4]}, who laughs and says, "Good thing it’s you—just give me a pass!" What should you do?`,
      explanation: 'Impartial enforcement and avoiding real or perceived conflicts of interest are mandatory under Canadian police conduct codes.',
      entries: [
        { label: 'Maintain polite professionalism, disclose the personal familiarity to your supervisor or request an uninvolved unit to handle enforcement impartially.', rationale: 'Correct — upholds public trust, impartiality, and conflict-of-interest safeguards.', isCorrect: true },
        { label: 'Cancel the stop immediately without logging it so nobody finds out you know each other.', rationale: 'Unethical preferential treatment and improper record omission.', isCorrect: false },
        { label: 'Issue the harshest possible charges beyond what radar supports just to prove you aren’t biased.', rationale: 'Punitive over-charging is equally improper and unlawful.', isCorrect: false },
        { label: 'Ask the driver to buy coffee for the shift in exchange for tearing up the notice.', rationale: 'Serious corruption and breach of trust.', isCorrect: false },
      ],
    }),
    (i, div) => ({
      subSkill: 'Witness Isolation & Scene Integrity',
      prompt: `Moments after a daytime ${['convenience-store theft', 'pharmacy robbery', 'parking-lot assault', 'bank-machine snatch'][i % 4]} in ${div}, ${3 + (i % 3)} agitated bystanders are clustered together debating whether the suspect’s jacket was navy or black. Once immediate safety and EMS needs are met, what should you do?`,
      explanation: 'Separating witnesses prevents cross-contamination of memories so each independent statement retains high evidentiary value.',
      entries: [
        { label: 'Politely separate the witnesses so they cannot confer, broadcast confirmed suspect details quickly, and record each individual account verbatim.', rationale: 'Correct — preserves uncontaminated independent testimony and speeds containment.', isCorrect: true },
        { label: 'Ask all four bystanders to agree on one shared description before you write anything down.', rationale: 'Contaminates independent memory and ruins courtroom reliability.', isCorrect: false },
        { label: 'Tell all bystanders to go home and email the station if they remember anything later.', rationale: 'Loses fresh, high-value eyewitness accounts and physical descriptions immediately.', isCorrect: false },
        { label: 'Show them a mugshot of a local repeat offender to jog their memory.', rationale: 'Suggestive identification contaminates evidence and violates Charter fairness.', isCorrect: false },
      ],
    }),
    (i, div) => ({
      subSkill: 'Pursuit Risk & Public Safety Proportionality',
      prompt: `In ${div}, you attempt to stop a compact car for an expired validation tag near a busy ${['elementary school dismissal zone', 'Saturday farmers’ market', 'crowded transit terminal', 'hospital crosswalk'][i % 4]}. The driver accelerates to ${85 + (i % 3) * 10} km/h through red lights, and your dashcam already captured the clear plate. What is the soundest tactical decision?`,
      explanation: 'When public danger of a high-speed chase vastly outweighs a minor regulatory offence—and vehicle ID is captured—discontinuing the pursuit protects civilian lives.',
      entries: [
        { label: 'Discontinue the high-speed pursuit immediately per policy, notify dispatch of the licence plate, direction, and offence, and pursue safe follow-up investigation.', rationale: 'Correct — balances public life safety proportionately against a minor non-violent offence.', isCorrect: true },
        { label: 'Match 110 km/h through red lights past pedestrians to avoid letting a motorist escape.', rationale: 'Disproportionate extreme risk to bystanders for an expired tag.', isCorrect: false },
        { label: 'Attempt a high-speed PIT manoeuvre beside the crowded crosswalk.', rationale: 'Catastrophic risk of vehicle spinout into pedestrians.', isCorrect: false },
        { label: 'Turn off emergency lights and chase silently at full speed so the driver doesn’t know you are behind them.', rationale: 'Violates pursuit safety standards and eliminates warning for cross-traffic.', isCorrect: false },
      ],
    }),
    (i, div) => ({
      subSkill: 'Youth Justice & Charter Cautioning',
      prompt: `In ${div}, you detain a ${14 + (i % 3)}-year-old caught vandalizing a ${['community hockey rink', 'transit shelter', 'public school wall', 'library entrance'][i % 4]}. The youth asks, "Do I have to answer your questions right now?" Under Canadian youth justice principles, how must you respond?`,
      explanation: 'Under the Charter and Youth Criminal Justice Act (YCJA), youth receive enhanced plain-language rights to silence, legal counsel, and parent/adult notification before any questioning.',
      entries: [
        { label: 'Explain clearly in plain age-appropriate language that they have the right to remain silent, to consult legal counsel, and to contact a parent or responsible adult before making any statement.', rationale: 'Correct — protects Charter and YCJA statutory rights fully.', isCorrect: true },
        { label: 'Tell them they must confess immediately or they will automatically spend a year in adult jail.', rationale: 'Unlawful coercion and legally false threat.', isCorrect: false },
        { label: 'Question them thoroughly first and contact their parents only after obtaining a signed confession.', rationale: 'Violates YCJA protections and renders the statement inadmissible.', isCorrect: false },
        { label: 'Ignore the question and keep asking who else participated.', rationale: 'Breaches right to silence and duty to facilitate counsel.', isCorrect: false },
      ],
    }),
  ];

  let iter = 0;
  while (results.length < count && iter < count * 6) {
    const k = Math.floor(iter / scenarios.length);
    const div = CANADIAN_DIVISIONS[(iter + k * 3) % CANADIAN_DIVISIONS.length];
    const item = scenarios[iter % scenarios.length](k, div);
    iter++;
    if (!tracker.add(item.prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(item.entries, rng);
    results.push({
      id: `q_oacp_sjt_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_oacp_sspo',
      sectionId: 'sec_oacp_problem',
      questionType: 'sjt',
      competencyTag: 'Police Problem Solving',
      subSkillTag: item.subSkill,
      prompt: item.prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: item.explanation,
      distractorRationales,
      difficulty: (results.length % 3) + 1,
      targetSeconds: 38,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 2. CBSA OTEE — Competency 2 (Analytical Thinking) & Competency 3 (Client Service Orientation)
 */
export function generateCbsaAnalyticalAndClientQuestions(anCount, csCount, startAnOrder, startCsOrder, rng, tracker) {
  const analytical = [];
  const clientService = [];

  // ANALYTICAL THINKING (Port triage, anomaly detection, conflicting interagency data, multi-constraint scheduling)
  const anTemplates = [
    (i, port) => {
      const haz = [
        'A commercial tanker arrives with a damaged corrosive-liquid placard and an actively dripping rear valve.',
        'A shipping container on Apron B is emitting pungent chemical vapour near two dock workers.',
        'A passenger vehicle stalls across the primary fire-lane entrance with smoke pouring from under the hood.',
        'An unattended hard-shell case with exposed wiring is reported beside the packed arrivals escalator.',
      ][i % 4];
      const minor1 = 'A traveller asks politely how to apply for a NEXUS card renewal next month.';
      const minor2 = 'A commercial driver has a minor formatting typo on an invoice for non-perishable furniture.';
      const minor3 = 'A colleague asks whether the break-room coffee machine has been descaled.';
      return {
        subSkill: 'Risk-Based Port Triage',
        prompt: `During a busy shift at ${port} (${['08:15', '11:30', '14:45', '18:20'][i % 4]}), four situations arise simultaneously:\n1. ${minor1}\n2. ${haz}\n3. ${minor2}\n4. ${minor3}\n\nApplying structured prioritization, which situation MUST be addressed FIRST?`,
        explanation: 'Immediate life-safety, hazmat, fire, and physical security hazards always outrank administrative inquiries and routine paperwork.',
        entries: [
          { label: 'Item 2 — Isolate the immediate physical/hazmat danger, protect bystanders, and summon emergency response per protocol.', rationale: 'Correct — life safety and active physical hazard containment come strictly first.', isCorrect: true },
          { label: 'Item 1 — Answer the NEXUS renewal question quickly before checking anything else.', rationale: 'Routine non-urgent question cannot precede an active safety threat.', isCorrect: false },
          { label: 'Item 3 — Resolve the commercial invoice typo first to keep freight moving.', rationale: 'Commercial flow never outranks immediate human safety.', isCorrect: false },
          { label: 'Item 4 — Handle internal office maintenance first.', rationale: 'Completely non-urgent compared to an active port emergency.', isCorrect: false },
        ],
      };
    },
    (i, port) => {
      const unitA = ['Intelligence Desk', 'Commercial Targeting Unit', 'Marine Manifest Team', 'Air Cargo Screening'][i % 4];
      const unitB = ['Primary Inspection Line', 'Warehouse Audit Clerk', 'Carrier Broker', 'Port Operations Log'][i % 4];
      const item = ['electronic components', 'packaged auto batteries', 'commercial textiles', 'refrigerated seafood'][i % 4];
      return {
        subSkill: 'Conflicting Report & Data Verification',
        prompt: `At ${port}, you receive a referral from the ${unitA} listing ${44 + (i % 9)} pallets of ${item} weighing ${(8800 + (i % 7) * 200).toLocaleString()} kg, whereas the ${unitB} log shows ${38 + (i % 7)} pallets weighing ${(11200 + (i % 5) * 200).toLocaleString()} kg under the same bill of lading. What is the most sound analytical next step?`,
        explanation: 'Analytical thinking requires isolating the exact discrepancy, checking primary source records (scale tickets, seal numbers, bill of lading), and coordinating with both units before releasing cargo.',
        entries: [
          { label: 'Hold release temporarily, verify the physical container seal, certified scale weight, and original bill of lading, and coordinate with both units to reconcile the 6-pallet / 2,400 kg mismatch.', rationale: 'Correct — systematic fact verification identifies whether this is a clerical error or concealed undeclared weight.', isCorrect: true },
          { label: 'Average the two numbers (45 pallets, 10,600 kg) and clear the shipment to avoid delays.', rationale: 'Fabricating an average destroys audit integrity and risks missing undeclared contraband.', isCorrect: false },
          { label: 'Discard the higher weight figure automatically assuming the first team made a typo.', rationale: 'Unverified assumption ignores a major red flag (fewer pallets weighing MORE).', isCorrect: false },
          { label: 'Release the truck immediately and email both teams next Monday.', rationale: 'Allows potentially non-compliant or undeclared cargo into Canada unchecked.', isCorrect: false },
        ],
      };
    },
    (i, port) => {
      const lanes = 3 + (i % 3);
      const staff = lanes + 2;
      const bottleneck = ['a stalled commuter sedan blocking Primary Booth #2', 'a barcode scanner outage in Primary Booth #1', 'two oversized RV trailers wedged in the tight car-only lane', 'a sudden tour-bus convoy arriving simultaneously'][i % 4];
      return {
        subSkill: 'Operational Bottleneck Analysis',
        prompt: `At ${port}, with ${lanes} active primary lanes and ${staff} officers on duty, wait times spike from ${6 + (i % 5)} minutes to ${36 + (i % 9)} minutes because of ${bottleneck}. Which response resolves the root bottleneck most effectively without compromising screening integrity?`,
        explanation: 'Effective operational analysis isolates the single physical/technical choke point, re-routes flow safely, and maintains full screening standards.',
        entries: [
          { label: 'Address the exact bottleneck directly (clear/redirect affected vehicles safely or switch to backup verification), open an adjacent standby booth if available, and keep full screening checks intact.', rationale: 'Correct — attacks the root cause of the queue while preserving border security standards.', isCorrect: true },
          { label: 'Waive passport and declaration checks for the next 50 cars to clear the line quickly.', rationale: 'Severe security breach; speed never justifies bypassing mandatory border screening.', isCorrect: false },
          { label: 'Close all remaining open booths until the single stalled lane is completely resolved.', rationale: 'Worsens total gridlock unnecessarily.', isCorrect: false },
          { label: 'Ignore the growing queue because wait times fluctuate naturally.', rationale: 'Passive inaction allows safety hazards from highway spillback.', isCorrect: false },
        ],
      };
    },
    (i, port) => {
      const clue = [
        'three travellers on the same flight who claim not to know each other yet share sequential ticket numbers, identical cash-bought itineraries, and the exact same hotel booking code',
        'a commercial courier driving 600 km out of the direct highway corridor to cross at a tiny rural port 10 minutes before closing with mismatched shipping seals',
        'two import invoices for identical industrial machinery where one declares $1,800 CAD and the wire-transfer receipt inside the cab shows $24,500 CAD',
        'an agricultural shipment declaring "kiln-dried pine" that contains live bark beetles and wet soil clinging to the pallet bases',
      ][i % 4];
      return {
        subSkill: 'Pattern & Anomaly Analysis',
        prompt: `During a ${['morning', 'midday', 'evening', 'overnight'][i % 4]} inspection at ${port}, you notice ${clue}. What is the strongest analytical interpretation and action?`,
        explanation: 'Multiple converging objective indicators warrant structured secondary referral and factual verification without jumping to premature accusations.',
        entries: [
          { label: 'Treat the converging objective anomalies as valid risk indicators, refer for structured secondary examination, and document each verifiable discrepancy accurately.', rationale: 'Correct — evidence-based analytical screening without bias or premature accusation.', isCorrect: true },
          { label: 'Dismiss the indicators as pure coincidence unless the traveller volunteers a confession.', rationale: 'Ignores clear objective risk convergence.', isCorrect: false },
          { label: 'Accuse the individuals loudly at the primary booth of organized crime before checking facts.', rationale: 'Premature, unprofessional escalation prior to methodical verification.', isCorrect: false },
          { label: 'Confiscate personal cellphones permanently without authority or documentation.', rationale: 'Exceeds proper documented examination procedures.', isCorrect: false },
        ],
      };
    },
  ];

  let aIter = 0;
  while (analytical.length < anCount && aIter < anCount * 4) {
    const port = CBSA_PORTS[aIter % CBSA_PORTS.length];
    const item = anTemplates[aIter % anTemplates.length](aIter, port);
    aIter++;
    if (!tracker.add(item.prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(item.entries, rng);
    analytical.push({
      id: `q_cbsa_an_${String(analytical.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_analytical',
      questionType: 'sjt',
      competencyTag: 'Analytical Thinking',
      subSkillTag: item.subSkill,
      prompt: item.prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: item.explanation,
      distractorRationales,
      difficulty: (analytical.length % 3) + 1,
      targetSeconds: 65,
      sortOrder: startAnOrder + analytical.length,
    });
  }

  // CLIENT SERVICE ORIENTATION (De-escalation, fairness, accessibility, bilingual service, handling upset travellers)
  const csTemplates = [
    (i, port) => {
      const issue = [
        'is selected for a routine random secondary baggage check and angrily accuses you of targeting them unfairly',
        'has a tight 35-minute domestic flight connection and begins shouting because secondary agricultural screening is taking ten minutes',
        'forgot to declare two bottles of wine above the duty-free limit and panics, begging you to "just overlook it this once"',
        'presents an expired work permit and demands loudly that you speak to their employer on their personal cellphone right now',
      ][i % 4];
      return {
        subSkill: 'De-Escalation & Regulatory Fairness',
        prompt: `At ${port} during the ${['morning', 'midday', 'afternoon', 'evening'][i % 4]} wave, a traveller at your inspection counter ${issue}. What response best demonstrates CBSA Client Service Orientation?`,
        explanation: 'High client service in border enforcement combines calm empathy, transparent explanation of fair non-discriminatory procedures, and firm adherence to the law.',
        entries: [
          { label: 'Stay calm and respectful, acknowledge their frustration, clearly explain the neutral statutory procedure in plain language, and complete the inspection efficiently without waiving legal rules.', rationale: 'Correct — balances dignity, fairness, clear communication, and regulatory integrity.', isCorrect: true },
          { label: 'Match their raised voice and warn them that one more word means automatic detention.', rationale: 'Escalates hostility unnecessarily and fails courtesy standards.', isCorrect: false },
          { label: 'Skip the required check immediately so the traveller leaves happy and avoids filing a complaint.', rationale: 'Compromises statutory border mandate to avoid conflict.', isCorrect: false },
          { label: 'Refuse to make eye contact or speak a single word while inspecting their luggage slowly.', rationale: 'Cold, disrespectful stonewalling damages public trust and inflames tension.', isCorrect: false },
        ],
      };
    },
    (i, port) => {
      const need = [
        'an elderly traveller using a mobility walker who speaks only French at a predominantly English-speaking port',
        'a parent travelling alone with two exhausted toddlers whose stroller wheel broke in the arrivals queue',
        'a deaf traveller pointing to a written note asking where to submit their commercial goods declaration',
        'a first-time international student confused by the difference between a study permit confirmation letter and the issued permit',
      ][i % 4];
      return {
        subSkill: 'Accessibility, Bilingualism & Inclusive Service',
        prompt: `During a busy ${['morning', 'midday', 'afternoon', 'evening'][i % 4]} arrivals wave at ${port}, you notice ${need}. What action best exemplifies public-service excellence?`,
        explanation: 'Canada’s Official Languages Act and accessibility commitments require proactive, respectful accommodation while upholding full verification standards.',
        entries: [
          { label: 'Provide proactive, respectful assistance—arranging active bilingual/written communication or accessible seating—and guide them clearly through every required step without cutting compliance corners.', rationale: 'Correct — delivers inclusive, dignified Canadian public service alongside full compliance.', isCorrect: true },
          { label: 'Tell them loudly to step to the back of the regular line until they figure out the forms themselves.', rationale: 'Fails basic accessibility, official-language, and client-service duties.', isCorrect: false },
          { label: 'Wave them straight through without verifying documents to save them effort.', rationale: 'Violates mandatory immigration and customs verification laws.', isCorrect: false },
          { label: 'Ask a random stranger in line to translate confidential immigration details aloud.', rationale: 'Breaches traveller privacy and risks inaccurate translation.', isCorrect: false },
        ],
      };
    },
    (i, port) => {
      const scenario = [
        'a colleague at the adjacent booth snaps sarcastically at a confused senior citizen who filled out the wrong side of the declaration card',
        'a commercial broker calls upset because an earlier shift misfiled their customs release paperwork, delaying perishable produce',
        'a family returning from a funeral abroad realizes they accidentally packed fresh apples from the airplane meal in their carry-on',
        'an internal IT technician arrives urgently to fix a failing passport reader while six travellers wait at your desk',
      ][i % 4];
      return {
        subSkill: 'Service Recovery & Team Professionalism',
        prompt: `While assigned to ${port} on a ${['weekday', 'holiday', 'weekend', 'overnight'][i % 4]} shift, you encounter a situation where ${scenario}. What is the MOST effective response?`,
        explanation: 'Constructive service recovery owns delays professionally, explains rules compassionately, and coordinates smoothly with colleagues without blaming others publicly.',
        entries: [
          { label: 'Respond constructively and professionally: apologize for any agency delay without blaming colleagues publicly, resolve or explain the proper rule clearly, and coordinate smooth handover.', rationale: 'Correct — models accountability, teamwork, and high-standard public service.', isCorrect: true },
          { label: 'Tell the client openly that the previous shift is always incompetent and they should complain online.', rationale: 'Unprofessional internal blaming erodes confidence in the agency.', isCorrect: false },
          { label: 'Ignore the issue entirely since it started with someone else.', rationale: 'Fails ownership and client-service responsibility.', isCorrect: false },
          { label: 'Promise an immediate fee waiver or unauthorized exception outside CBSA policy.', rationale: 'Creates false expectations and breaches regulatory authority.', isCorrect: false },
        ],
      };
    },
  ];

  let cIter = 0;
  while (clientService.length < csCount && cIter < csCount * 4) {
    const port = CBSA_PORTS[cIter % CBSA_PORTS.length];
    const item = csTemplates[cIter % csTemplates.length](cIter, port);
    cIter++;
    if (!tracker.add(item.prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(item.entries, rng);
    clientService.push({
      id: `q_cbsa_cs_${String(clientService.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_client',
      questionType: 'sjt',
      competencyTag: 'Client Service Orientation',
      subSkillTag: item.subSkill,
      prompt: item.prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: item.explanation,
      distractorRationales,
      difficulty: (clientService.length % 3) + 1,
      targetSeconds: 60,
      sortOrder: startCsOrder + clientService.length,
    });
  }

  return { analytical, clientService };
}

/**
 * 3. RCMP OEA — Section 5 Business Reasoning (180 Qs) & Section 6 Workstyle Preference (117 Qs)
 */
export function generateRcmpBusinessAndWorkstyle(bizCount, wsCount, startBizOrder, startWsOrder, rng, tracker) {
  const business = [];
  const workstyle = [];

  // BUSINESS REASONING: Policy logic, detachment resource allocation, data-trend inference, case prioritization
  const bizBuilders = [
    (i) => {
      const units = 4 + (i % 5);
      const callsA = 18 + (i % 9);
      const callsB = callsA + 6 + (i % 5);
      const avgMinA = 25;
      const avgMinB = 30;
      const hrsA = ((callsA * avgMinA) / 60).toFixed(1);
      const hrsB = ((callsB * avgMinB) / 60).toFixed(1);
      const prompt = `A regional RCMP detachment tracks weekly call workload across two zones (${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][i % 12]}):\n• **Zone North:** ${callsA} calls averaging ${avgMinA} min each (${hrsA} officer-hours)\n• **Zone South:** ${callsB} calls averaging ${avgMinB} min each (${hrsB} officer-hours)\nCurrently, **${units} patrol units** are split equally, causing Zone South response times to lag by ${9 + (i % 6)} minutes. Which evidence-based adjustment is most logical?`;
      return {
        subSkill: 'Operational Workload & Resource Reasoning',
        prompt,
        explanation: `Zone South demands significantly more officer-hours (${hrsB} hrs vs ${hrsA} hrs) with slower response times; shifting patrol capacity toward Zone South during peak windows directly addresses the verified gap.`,
        entries: [
          { label: 'Rebalance patrol deployment dynamically so Zone South receives higher peak coverage proportional to its verified call-hour demand while keeping baseline coverage in Zone North.', rationale: 'Correct — data-driven allocation directly addresses the measured workload imbalance.', isCorrect: true },
          { label: 'Move every single unit to Zone South and leave Zone North completely unstaffed all week.', rationale: 'Creates an unacceptable total coverage gap in Zone North.', isCorrect: false },
          { label: 'Keep the 50/50 split unchanged since both zones have the same geographic size.', rationale: 'Ignores clear empirical call-hour and response-time data.', isCorrect: false },
          { label: 'Stop logging calls under 20 minutes in Zone South so the average time looks smaller.', rationale: 'Manipulating operational statistics hides real safety risks.', isCorrect: false },
        ],
      };
    },
    (i) => {
      const budget = (40 + (i % 8) * 10) * 1000;
      const optACost = Math.round(budget * 0.85);
      const optASave = 14 + (i % 6);
      const optBCost = Math.round(budget * 0.95);
      const optBSave = 6 + (i % 4);
      const prompt = `Your detachment has a strict **$${budget.toLocaleString()} CAD** annual modernization cap for ${['Division E', 'Division K', 'Division F', 'Division D', 'Division H', 'Division J'][i % 6]}:\n• **Option X:** Costs $${optACost.toLocaleString()}, cuts report-entry time by ${optASave}%, integrates directly with existing CAD terminals.\n• **Option Y:** Costs $${optBCost.toLocaleString()}, cuts report-entry time by ${optBSave}%, requires $${(10 + (i % 5)) * 1000} in separate annual licensing not included above.\nWhich procurement recommendation is most logically defensible?`;
      return {
        subSkill: 'Cost-Benefit & Budget Reasoning',
        prompt,
        explanation: `Option X stays within budget ($${optACost.toLocaleString()} ≤ $${budget.toLocaleString()}), delivers higher efficiency (${optASave}% vs ${optBSave}%), and avoids hidden integration/licensing overruns.`,
        entries: [
          { label: `Select Option X — it stays under the $${budget.toLocaleString()} cap, delivers higher time savings (${optASave}%), and integrates seamlessly without hidden fees.`, rationale: 'Correct — superior on cost, efficiency, budget compliance, and integration.', isCorrect: true },
          { label: 'Select Option Y because higher upfront spending guarantees superior software.', rationale: 'Fallacy — Option Y exceeds total budget with licensing fees AND saves less time.', isCorrect: false },
          { label: 'Purchase both Option X and Option Y simultaneously to compare them.', rationale: 'Violates the strict annual budget ceiling.', isCorrect: false },
          { label: 'Forfeit the entire modernization budget to avoid making any decision.', rationale: 'Fails to capture verified operational time savings.', isCorrect: false },
        ],
      };
    },
    (i) => {
      const ruleHours = 48 + (i % 3) * 24;
      const shiftDays = 2 + (i % 3);
      const officer = ['Constable Gagnon', 'Constable Patel', 'Constable Roy', 'Constable Singh', 'Constable Tremblay', 'Constable Chen'][i % 6];
      const prompt = `Detachment Policy ${10 + (i % 15)}-C states:\n1. Any overtime claim exceeding 4 hours requires written Staff Sergeant pre-approval EXCEPT during active emergency call-outs.\n2. All overtime logs must be submitted within ${ruleHours} hours of shift completion.\n${officer} worked ${5 + (i % 3)} hours of unplanned overtime on a highway search-and-rescue call-out and submitted the log ${shiftDays} days (${shiftDays * 24} hours) later. Does this claim comply with policy?`;
      const withinTime = shiftDays * 24 <= ruleHours;
      const rightLabel = withinTime
        ? `Yes — active emergency call-outs are exempt from pre-approval, and ${shiftDays * 24} hours is within the ${ruleHours}-hour submission deadline.`
        : `No — although emergency call-outs waive pre-approval, submitting at ${shiftDays * 24} hours missed the mandatory ${ruleHours}-hour submission window.`;
      return {
        subSkill: 'Policy Compliance & Conditional Logic',
        prompt,
        explanation: `Rule 1 exempts emergency call-outs from pre-approval; Rule 2 checks ${shiftDays * 24} hrs vs ${ruleHours} hrs (${withinTime ? 'compliant' : 'late'}).`,
        entries: [
          { label: rightLabel, rationale: 'Correct — accurately applies BOTH the emergency exception and the exact hour deadline.', isCorrect: true },
          { label: withinTime ? 'No — overtime over 4 hours is strictly forbidden even during rescues.' : 'Yes — emergency call-outs waive both pre-approval and all submission deadlines forever.', rationale: 'Misreads the exact scope of the emergency exception in Rule 1 vs Rule 2.', isCorrect: false },
          { label: 'Cannot be evaluated without knowing which patrol vehicle was driven.', rationale: 'Vehicle choice is irrelevant to Policy 14-C.', isCorrect: false },
          { label: 'Only 1 hour is eligible because pre-approval applies to every hour over 4.', rationale: 'Ignores the explicit emergency call-out exception in Rule 1.', isCorrect: false },
        ],
      };
    },
    (i) => {
      const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
      const v1 = 42 + (i % 10);
      const v2 = v1 - 5;
      const v3 = v2 - 6;
      const v4 = v3 - 4;
      const prompt = `After installing mobile speed displays along Corridor ${String.fromCharCode(65 + (i % 8))}, speeding tickets fell steadily across four weeks (${weeks[0]}: ${v1}, ${weeks[1]}: ${v2}, ${weeks[2]}: ${v3}, ${weeks[3]}: ${v4}). However, traffic counters show that two of those weeks fell during school break when total vehicle volume dropped by ${35 + (i % 4) * 5}%. What is the soundest analytical conclusion?`;
      return {
        subSkill: 'Confounding Variables & Data Reasoning',
        prompt,
        explanation: 'A 45% drop in traffic volume during school break is a major confounding factor; ticket decline alone cannot prove the speed displays caused the entire reduction without normalizing per-vehicle rates.',
        entries: [
          { label: 'The data shows a downward ticket count, but traffic volume changes during school break confound the result; compare speeding RATES per 1,000 vehicles across normal school weeks before declaring full effectiveness.', rationale: 'Correct — recognizes the confounding variable and identifies the exact metric needed.', isCorrect: true },
          { label: 'The speed displays definitely eliminated 100% of habitual speeders.', rationale: 'Unjustified causal leap ignoring the 45% traffic volume drop.', isCorrect: false },
          { label: 'The speed displays failed completely and must be uninstalled immediately.', rationale: 'Unsupported negative conclusion before controlling for traffic volume.', isCorrect: false },
          { label: 'Radar equipment must be broken whenever weekly citations decrease.', rationale: 'Baseless assumption not supported by any evidence.', isCorrect: false },
        ],
      };
    },
  ];

  let bIter = 0;
  while (business.length < bizCount && bIter < bizCount * 8) {
    const k = Math.floor(bIter / bizBuilders.length);
    const item = bizBuilders[bIter % bizBuilders.length](k);
    bIter++;
    if (!tracker.add(item.prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(item.entries, rng);
    business.push({
      id: `q_rcmp_biz_${String(business.length + 1).padStart(3, '0')}`,
      examId: 'exam_rcmp_oea',
      sectionId: 'sec_rcmp_business',
      questionType: 'mcq',
      competencyTag: 'Business Reasoning',
      subSkillTag: item.subSkill,
      prompt: item.prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: item.explanation,
      distractorRationales,
      difficulty: (business.length % 3) + 1,
      targetSeconds: 50,
      sortOrder: startBizOrder + business.length,
    });
  }

  // WORKSTYLE PREFERENCE (117 distinct authentic workplace Likert 1–5 items, balanced positive=5 & reverse-keyed=1!)
  const workstyleStatements = [
    ['Accountability & Integrity', 'I promptly report my own clerical errors to a supervisor even if nobody else would likely discover them.', '5'],
    ['Accountability & Integrity', 'When a minor mistake slows down a busy shift, I prefer to quietly fix it without documenting it.', '1'],
    ['Accountability & Integrity', 'I hold myself to the same ethical standard whether a supervisor is watching or I am working independently.', '5'],
    ['Accountability & Integrity', 'If a policy slows down a routine task, I feel comfortable bypassing it when I think the outcome will be fine.', '1'],
    ['Accountability & Integrity', 'I accept constructive feedback calmly and use it to improve my future work performance.', '5'],
    ['Accountability & Integrity', 'When a team project runs into trouble, my first instinct is to point out which teammate caused the delay.', '1'],
    ['Accountability & Integrity', 'Keeping promises I make to coworkers and members of the public is personally important to me.', '5'],
    ['Accountability & Integrity', 'I sometimes bend administrative rules to help friends or acquaintances save time.', '1'],
    ['Accountability & Integrity', 'I document facts accurately even when an incomplete summary would be faster to write.', '5'],
    ['Accountability & Integrity', 'I feel irritated whenever supervisors audit or double-check my completed paperwork.', '1'],
    ['Composure Under Stress', 'I remain calm and methodical when several urgent demands arrive at the exact same moment.', '5'],
    ['Composure Under Stress', 'When someone speaks to me in an angry or frustrated tone, I tend to raise my voice right back.', '1'],
    ['Composure Under Stress', 'I can set aside personal frustration quickly so it does not affect how I treat the next person I assist.', '5'],
    ['Composure Under Stress', 'Unexpected last-minute changes to my daily schedule leave me flustered for the rest of the shift.', '1'],
    ['Composure Under Stress', 'In high-pressure situations, I pause briefly to assess risks before taking decisive action.', '5'],
    ['Composure Under Stress', 'I often make hasty choices just to get tense interactions over with as fast as possible.', '1'],
    ['Composure Under Stress', 'After a demanding workday, I rely on healthy routines to reset mentally for the next shift.', '5'],
    ['Composure Under Stress', 'Repeated interruptions during complex tasks cause me to lose patience with coworkers.', '1'],
    ['Composure Under Stress', 'Coworkers often look to me to stay level-headed when unexpected emergencies arise.', '5'],
    ['Composure Under Stress', 'Under tight deadlines, I frequently skip safety or verification steps to finish sooner.', '1'],
    ['Teamwork & Collaboration', 'I actively share useful operational updates with incoming shift partners so nothing falls through the cracks.', '5'],
    ['Teamwork & Collaboration', 'I strongly prefer working completely alone and resent having to coordinate with other departments.', '1'],
    ['Teamwork & Collaboration', 'When a teammate is overloaded with urgent files, I step in willingly to help balance the workload.', '5'],
    ['Teamwork & Collaboration', 'If a colleague struggles with a procedure I know well, I assume it is not my responsibility to assist.', '1'],
    ['Teamwork & Collaboration', 'I listen carefully to perspectives different from my own before forming a final workplace opinion.', '5'],
    ['Teamwork & Collaboration', 'During team briefings, I rarely pay attention once my own portion of the assignment is covered.', '1'],
    ['Teamwork & Collaboration', 'I address workplace disagreements respectfully and directly rather than gossiping with other staff.', '5'],
    ['Teamwork & Collaboration', 'I prefer to keep helpful tips to myself so my individual metrics stand out above teammates.', '1'],
    ['Teamwork & Collaboration', 'Clear, polite communication with dispatchers and support staff makes every operation safer.', '5'],
    ['Teamwork & Collaboration', 'Working alongside people with different work paces quickly frustrates me.', '1'],
    ['Cultural Respect & Service', 'I treat every community member with dignity and fairness regardless of background, language, or status.', '5'],
    ['Cultural Respect & Service', 'I find it tiresome to slow down and explain procedures clearly to people unfamiliar with local rules.', '1'],
    ['Cultural Respect & Service', 'Learning about diverse cultural perspectives helps me serve communities more effectively.', '5'],
    ['Cultural Respect & Service', 'People who struggle to communicate in my primary language should prepare better before asking for help.', '1'],
    ['Cultural Respect & Service', 'I strive to stay neutral and avoid making quick assumptions based on a person’s appearance.', '5'],
    ['Cultural Respect & Service', 'Once I form a first impression of someone, new facts rarely change my mind.', '1'],
    ['Cultural Respect & Service', 'Building everyday positive relationships in a community prevents misunderstandings during crises.', '5'],
    ['Cultural Respect & Service', 'Public-service roles should focus solely on enforcing rules rather than listening to citizen concerns.', '1'],
    ['Cultural Respect & Service', 'I take extra care to ensure vulnerable individuals—such as seniors or youth—understand their rights.', '5'],
    ['Cultural Respect & Service', 'Showing empathy during a difficult interaction makes an officer appear weak.', '1'],
    ['Detail & Conscientiousness', 'I double-check dates, names, and reference numbers before submitting any official form.', '5'],
    ['Detail & Conscientiousness', 'Checking small administrative details feels like a waste of my time.', '1'],
    ['Detail & Conscientiousness', 'I keep my equipment, workspace, and notes organized so I can locate critical items immediately.', '5'],
    ['Detail & Conscientiousness', 'I frequently leave minor follow-up tasks unfinished until someone reminds me.', '1'],
    ['Detail & Conscientiousness', 'I arrive early enough before shift briefings to review active alerts and inspect my gear.', '5'],
    ['Detail & Conscientiousness', 'Being five to ten minutes late is harmless as long as the shift eventually gets done.', '1'],
    ['Detail & Conscientiousness', 'I verify facts from multiple sources before drawing firm conclusions in a written report.', '5'],
    ['Detail & Conscientiousness', 'If a report looks mostly right at a glance, I rarely re-read it for accuracy.', '1'],
    ['Detail & Conscientiousness', 'I follow checklists consistently even on tasks I have performed hundreds of times.', '5'],
    ['Detail & Conscientiousness', 'Routine inspection checklists are unnecessary once you have more than a year of experience.', '1'],
    ['Adaptability & Learning', 'I welcome updated procedures and study policy changes thoroughly rather than sticking to old habits.', '5'],
    ['Adaptability & Learning', 'Frequent updates to technology or reporting systems annoy me so much that I resist using them.', '1'],
    ['Adaptability & Learning', 'When assigned to an unfamiliar rural or urban community, I take initiative to learn local geography quickly.', '5'],
    ['Adaptability & Learning', 'I prefer roles where duties never change and no ongoing training is required.', '1'],
    ['Adaptability & Learning', 'After completing a difficult task, I reflect honestly on what I could handle even better next time.', '5'],
    ['Adaptability & Learning', 'Once I pass academy or initial onboarding, further skill development is rarely necessary.', '1'],
    ['Adaptability & Learning', 'I can switch smoothly between quiet administrative work and urgent field tasks as priorities shift.', '5'],
    ['Adaptability & Learning', 'Having to shift gears abruptly from paperwork to an emergency call throws off my focus completely.', '1'],
    ['Adaptability & Learning', 'I ask thoughtful clarifying questions whenever a directive seems unclear rather than guessing.', '5'],
    ['Adaptability & Learning', 'Asking a supervisor to clarify an unclear instruction makes me look unprepared, so I guess instead.', '1'],
    ['Sound Judgment & Restraint', 'I rely on calm verbal communication first whenever a tense situation can be resolved safely without force.', '5'],
    ['Sound Judgment & Restraint', 'Taking an authoritative, intimidating stance immediately is the fastest way to gain respect.', '1'],
    ['Sound Judgment & Restraint', 'I evaluate both short-term safety and long-term community impact before making tough decisions.', '5'],
    ['Sound Judgment & Restraint', 'Acting purely on gut instinct is usually better than pausing to verify objective facts.', '1'],
    ['Sound Judgment & Restraint', 'I protect confidential workplace information strictly and never discuss active cases socially.', '5'],
    ['Sound Judgment & Restraint', 'Sharing interesting work stories with close friends is fine as long as I leave out last names.', '1'],
    ['Sound Judgment & Restraint', 'I maintain clear professional boundaries even when community members offer small gifts or favours.', '5'],
    ['Sound Judgment & Restraint', 'Accepting free meals or discounts while on duty is harmless appreciation.', '1'],
    ['Sound Judgment & Restraint', 'When two rules seem to conflict in a fast-moving situation, I prioritize human life and consult supervision.', '5'],
    ['Sound Judgment & Restraint', 'If an unusual problem falls outside my routine manual, I wait passively until someone else solves it.', '1'],
    ['Reliability & Work Ethic', 'I stay focused and thorough during quiet overnight shifts just as much as during busy daytime hours.', '5'],
    ['Reliability & Work Ethic', 'During slow shifts, I feel justified relaxing vigilance and checking personal social media.', '1'],
    ['Reliability & Work Ethic', 'I complete unpleasant or tedious duties with the same care as exciting assignments.', '5'],
    ['Reliability & Work Ethic', 'I put minimum effort into routine tasks that feel boring or repetitive.', '1'],
    ['Reliability & Work Ethic', 'My colleagues can count on me to follow through on every file I volunteer to handle.', '5'],
    ['Reliability & Work Ethic', 'I often overcommit to tasks and then drop lower-priority items without notifying others.', '1'],
    ['Reliability & Work Ethic', 'I take pride in maintaining physical and mental readiness for demanding public-safety schedules.', '5'],
    ['Reliability & Work Ethic', 'Rotating shift schedules make me irritable toward coworkers and the public.', '1'],
    ['Reliability & Work Ethic', 'I take ownership of unresolved tasks at shift handover rather than dumping disorganization on the next team.', '5'],
    ['Reliability & Work Ethic', 'Once my shift clock hits the end time, I immediately drop everything regardless of handover clarity.', '1'],
    ['Conflict Resolution', 'I stay objective when mediating disputes between two angry citizens, giving both sides a fair chance to speak.', '5'],
    ['Conflict Resolution', 'When two people argue, I usually side quickly with whoever sounds calmer and wrap up the call.', '1'],
    ['Conflict Resolution', 'I recognize when my own emotions are rising and consciously slow my breathing and speech.', '5'],
    ['Conflict Resolution', 'If someone insults my professionalism, I believe it is important to prove them wrong on the spot.', '1'],
    ['Conflict Resolution', 'I separate a person’s behaviour in a crisis from their basic worth as a human being.', '5'],
    ['Conflict Resolution', 'Repeat callers rarely deserve the same careful listening as first-time complainants.', '1'],
    ['Conflict Resolution', 'I collaborate respectfully with paramedics, firefighters, and social workers to protect public welfare.', '5'],
    ['Conflict Resolution', 'Working alongside non-police emergency responders slows down scene management unnecessarily.', '1'],
    ['Conflict Resolution', 'I explain the "why" behind lawful instructions whenever time and safety permit.', '5'],
    ['Conflict Resolution', 'Citizens should simply obey commands without expecting any explanation.', '1'],
    ['Integrity Consistency Check', 'I verify every witness quote carefully before attributing it in an official statement.', '5'],
    ['Integrity Consistency Check', 'If I forget an exact detail from an hour ago, filling in a plausible guess keeps the report neat.', '1'],
    ['Integrity Consistency Check', 'I speak up respectfully if I observe an unsafe practice that could injure a colleague or civilian.', '5'],
    ['Integrity Consistency Check', 'Pointing out a senior teammate’s safety lapse is disrespectful, so I stay quiet.', '1'],
    ['Integrity Consistency Check', 'I balance firmness in enforcing the law with genuine courtesy in my tone and posture.', '5'],
    ['Integrity Consistency Check', 'Being polite to someone receiving a citation undermines legal authority.', '1'],
    ['Integrity Consistency Check', 'I organize my workload proactively so mandatory court deadlines are never missed.', '5'],
    ['Integrity Consistency Check', 'I do my best work only when I wait until the very last hour before a deadline.', '1'],
    ['Integrity Consistency Check', 'I value honest self-assessment over pretending I never experience doubts or challenges.', '5'],
    ['Integrity Consistency Check', 'Admitting I need guidance on a rare statute shows weakness.', '1'],
    ['Integrity Consistency Check', 'I remain patient and attentive even when interviewing a witness who repeats themselves out of stress.', '5'],
    ['Integrity Consistency Check', 'Interrupting rambling witnesses firmly is the best way to control every interview.', '1'],
    ['Integrity Consistency Check', 'I respect chain of command while still communicating critical field risks clearly upward.', '5'],
    ['Integrity Consistency Check', 'I dislike taking direction from supervisors whose style differs from mine.', '1'],
    ['Integrity Consistency Check', 'I keep personal political or social opinions strictly separate from impartial public duties.', '5'],
    ['Integrity Consistency Check', 'Officers should let citizens know their personal views on local politics during community events.', '1'],
    ['Integrity Consistency Check', 'I maintain composure and professionalism even when being filmed by bystanders during a lawful stop.', '5'],
    ['Integrity Consistency Check', 'Bystanders filming lawful public duties irritate me enough to confront them immediately.', '1'],
    ['Integrity Consistency Check', 'I double-check vehicle safety equipment and first-aid kits before departing the detachment.', '5'],
    ['Integrity Consistency Check', 'Assuming the previous shift checked cruiser safety gear saves valuable patrol time.', '1'],
    ['Integrity Consistency Check', 'I handle sensitive personal information strictly on a need-to-know basis.', '5'],
    ['Integrity Consistency Check', 'Looking up neighbours or acquaintances in work databases out of curiosity is harmless if I tell no one.', '1'],
    ['Integrity Consistency Check', 'I sustain steady motivation even when investigative results take months of patient follow-up.', '5'],
    ['Integrity Consistency Check', 'Long-term investigative follow-up bores me unless there is immediate action.', '1'],
    ['Integrity Consistency Check', 'I treat administrative support staff with the same respect I show senior commanders.', '5'],
    ['Integrity Consistency Check', 'I strive to leave every community interaction calmer and safer than I found it.', '5'],
    ['Integrity Consistency Check', 'Consistent truthfulness in small matters builds the foundation for courtroom credibility.', '5'],
  ];

  const likertOpts = [
    { id: '1', label: '1 — Strongly Disagree' },
    { id: '2', label: '2 — Disagree' },
    { id: '3', label: '3 — Neutral' },
    { id: '4', label: '4 — Agree' },
    { id: '5', label: '5 — Strongly Agree' },
  ];

  for (let i = 0; i < wsCount && i < workstyleStatements.length; i++) {
    const [trait, stmt, key] = workstyleStatements[i];
    const prompt = `Rate how accurately this workplace statement describes your real habits:\n\n"${stmt}"`;
    if (!tracker.add(prompt)) continue;
    const isPos = key === '5';
    workstyle.push({
      id: `q_rcmp_ws_${String(workstyle.length + 1).padStart(3, '0')}`,
      examId: 'exam_rcmp_oea',
      sectionId: 'sec_rcmp_workstyle',
      questionType: 'likert',
      competencyTag: 'Workstyle Preference',
      subSkillTag: trait,
      prompt,
      visualData: null,
      options: likertOpts,
      correctAnswer: key,
      explanation: isPos
        ? `Reflects core RCMP ${trait} alignment (Agree / Strongly Agree). Stay consistent across paired workplace items.`
        : `Reverse-keyed consistency item for ${trait} (Disagree / Strongly Disagree). Contradicting paired items flags response-distortion alerts.`,
      distractorRationales: {
        '1': isPos ? 'Misaligned with public-safety expectations for this trait.' : 'Aligned — rejects counterproductive workplace habit.',
        '2': isPos ? 'Weak alignment with core RCMP trait.' : 'Aligned — consistently disagrees with counterproductive habit.',
        '3': 'Overusing Neutral weakens profile clarity on core integrity and safety traits.',
        '4': isPos ? 'Aligned — reflects steady workplace professionalism.' : 'Misaligned — endorses a habit that conflicts with public-safety standards.',
        '5': isPos ? 'Strongly aligned — core RCMP professional competency.' : 'Strongly misaligned — high risk for workstyle screening.',
      },
      difficulty: 1,
      targetSeconds: 18,
      sortOrder: startWsOrder + workstyle.length,
    });
  }

  return { business, workstyle };
}

/**
 * 4. Alberta APCAT — Stage 2A Judgement & Priority Ordering (I–IV) (246 Qs) + Observation ID (50 Qs)
 */
export function generateApcatJudgementAndObservation(judgeCount, obsCount, startJudgeOrder, startObsOrder, rng, tracker) {
  const judgement = [];
  const observation = [];

  // 50 Observation & Physical Feature Identification Questions (Stage 1 — permanent bone/scar/ear traits vs changeable hats/glasses!)
  const obsFeatures = [
    ['high-arched eyebrows, square jawline, and a 2 cm crescent scar above the left brow', 'square jawline and crescent scar above the left brow', 'removed baseball cap and added tinted sunglasses', 'round jawline with no facial scars'],
    ['prominent cleft chin, attached earlobes, and a small mole beside the right nostril', 'cleft chin, attached earlobes, and mole beside right nostril', 'shaved moustache and put on a navy winter toque', 'pointed chin with detached earlobes and no mole'],
    ['distinctive curved nasal bridge, closely set eyes, and a horizontal scar across the lower chin', 'curved nasal bridge, closely set eyes, and lower-chin scar', 'dyed hair darker and put on clear reading glasses', 'straight narrow nose and wide-set eyes without chin scar'],
    ['broad cheekbones, notched left ear helix, and deep vertical frown crease between brows', 'broad cheekbones, notched left ear helix, and brow crease', 'grew a short beard and switched from hoodie to suit jacket', 'narrow cheekbones and smooth unnotched left ear'],
    ['asymmetric hairline peak, almond-shaped eyes, and a faded tattoo dot below the right ear', 'asymmetric hairline peak and tattoo mark below right ear', 'added headphones and a plaid scarf', 'straight hairline with no markings near either ear'],
  ];
  // 25 Official Calgary APCAT Traffic Collision Diagram Matching SVGs + 25 Forensic Disguise/Feature ID Questions = 50 Observation Qs!
  const collisionPairs = [
    ['Macleod Trail', '17th Ave SW', 'N', 'W', 'NE', 'Vehicle 1 (Navy) travels NORTHBOUND on Macleod Trail while Vehicle 2 (Crimson) travels WESTBOUND on 17th Ave SW, colliding in the Northeast (NE) quadrant of the intersection.'],
    ['Jasper Ave', '109 Street', 'S', 'E', 'SW', 'Vehicle 1 (Navy) travels SOUTHBOUND on 109 Street while Vehicle 2 (Crimson) travels EASTBOUND on Jasper Ave, colliding in the Southwest (SW) quadrant of the intersection.'],
    ['Crowchild Tr', '16th Ave NW', 'E', 'N', 'SE', 'Vehicle 1 (Navy) travels EASTBOUND on 16th Ave NW while Vehicle 2 (Crimson) travels NORTHBOUND on Crowchild Tr, colliding in the Southeast (SE) quadrant of the intersection.'],
    ['Deerfoot Tr', '32nd Ave NE', 'W', 'S', 'NW', 'Vehicle 1 (Navy) travels WESTBOUND on 32nd Ave NE while Vehicle 2 (Crimson) travels SOUTHBOUND on Deerfoot Tr, colliding in the Northwest (NW) quadrant of the intersection.'],
    ['Gaetz Ave', '49th Street', 'N', 'E', 'SE', 'Vehicle 1 (Navy) travels NORTHBOUND on Gaetz Ave while Vehicle 2 (Crimson) travels EASTBOUND on 49th Street, colliding in the Southeast (SE) quadrant of the intersection.'],
  ];
  const collisionCount = Math.floor(obsCount / 2);
  const oppDir = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const corners = ['NW', 'NE', 'SW', 'SE'];
  for (let i = 0; i < collisionCount; i++) {
    const [nsRoad, ewRoad, v1Dir, v2Dir, impactCorner, desc] = collisionPairs[i % collisionPairs.length];
    const timeStr = `${String(7 + (i % 15)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')} hrs`;
    const sector = ALBERTA_SECTORS[i % ALBERTA_SECTORS.length];
    const prompt = `Collision Report (${sector}, ${timeStr}): ${desc} Which diagram (A, B, C, or D) accurately matches the reported vehicle headings and impact quadrant?`;
    if (!tracker.add(prompt)) continue;

    const correctOpt = { v1Dir, v2Dir, impactCorner, isCorrect: true, why: `Correct — shows V1 heading ${v1Dir}, V2 heading ${v2Dir}, and impact in the ${impactCorner} quadrant.` };
    const wrong1 = { v1Dir: oppDir[v1Dir], v2Dir, impactCorner, isCorrect: false, why: `Incorrect — Vehicle 1 is travelling ${oppDir[v1Dir]} instead of ${v1Dir}.` };
    const wrong2 = { v1Dir, v2Dir: oppDir[v2Dir], impactCorner, isCorrect: false, why: `Incorrect — Vehicle 2 is travelling ${oppDir[v2Dir]} instead of ${v2Dir}.` };
    const wrong3 = { v1Dir, v2Dir, impactCorner: corners[(corners.indexOf(impactCorner) + 2) % 4], isCorrect: false, why: `Incorrect — places the impact marker (✕) in the wrong intersection quadrant.` };

    const shuffledOpts = shuffle([correctOpt, wrong1, wrong2, wrong3], rng);
    const letters = ['A', 'B', 'C', 'D'];
    let correctAnswer = 'A';
    const options = [];
    const distractorRationales = {};
    const diagramOpts = [];

    shuffledOpts.forEach((o, idx) => {
      const letter = letters[idx];
      options.push({ id: letter, label: `Diagram ${letter}` });
      distractorRationales[letter] = o.why;
      diagramOpts.push({ letter, v1Dir: o.v1Dir, v2Dir: o.v2Dir, impactCorner: o.impactCorner });
      if (o.isCorrect) correctAnswer = letter;
    });

    observation.push({
      id: `q_apcat_col_${String(i + 1).padStart(3, '0')}`,
      examId: 'exam_alberta_apcat',
      sectionId: 'sec_apcat_cognitive',
      exhibitId: null,
      questionType: 'mcq',
      competencyTag: 'Observation & Traffic',
      subSkillTag: 'Collision Scene Diagram Matching',
      prompt,
      visualData: {
        kind: 'collision_diagram',
        title: `${nsRoad} & ${ewRoad} — Collision Diagrams`,
        collisionDiagram: { nsRoad, ewRoad, options: diagramOpts },
      },
      options,
      correctAnswer,
      explanation: `Diagram ${correctAnswer} accurately plots Vehicle 1 (${v1Dir}), Vehicle 2 (${v2Dir}), and the ${impactCorner} quadrant impact.`,
      distractorRationales,
      difficulty: 2,
      targetSeconds: 45,
      sortOrder: startObsOrder + observation.length,
    });
  }

  for (let i = 0; i < obsCount - collisionCount; i++) {
    const [refDesc, permanentMatch, disguiseChange, wrongBone] = obsFeatures[i % obsFeatures.length];
    const sector = ALBERTA_SECTORS[i % ALBERTA_SECTORS.length];
    const weeks = 2 + (i % 5);
    const prompt = `In ${sector}, a reference BOLO subject has **${refDesc}**. Four surveillance photos are captured ${weeks} weeks later. Relying on permanent facial structure rather than changeable clothing or accessories, which candidate matches the reference subject?`;
    if (!tracker.add(prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        {
          label: `Candidate exhibiting ${permanentMatch}, even though they ${disguiseChange}.`,
          rationale: 'Correct — clothing, hats, hair dye, facial hair, and glasses change easily, whereas bone structure, ear shape, and permanent scars remain constant.',
          isCorrect: true,
        },
        {
          label: `Candidate wearing the exact same jacket and hat as the original BOLO, but showing ${wrongBone}.`,
          rationale: 'Classic APCAT trap — matching temporary clothing while contradicting immutable facial/ear geometry.',
          isCorrect: false,
        },
        {
          label: `Candidate with identical hair colour and sunglasses, but ${wrongBone}.`,
          rationale: 'Hair colour and sunglasses are easily altered; bone structure and scar absence exclude a match.',
          isCorrect: false,
        },
        {
          label: 'None can ever match once a suspect changes headwear or grows facial hair.',
          rationale: 'False — officers specifically use stable anatomical markers (ears, jaw, nose bridge, scars) to see past disguises.',
          isCorrect: false,
        },
      ],
      rng
    );
    observation.push({
      id: `q_apcat_obs_${String(observation.length + 1).padStart(3, '0')}`,
      examId: 'exam_alberta_apcat',
      sectionId: 'sec_apcat_cognitive',
      exhibitId: null,
      questionType: 'mcq',
      competencyTag: 'Observation & Traffic',
      subSkillTag: 'Forensic Feature Identification',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: 'APCAT Observation tests whether candidates rely on immutable anatomical landmarks (jawline, nose bridge, ear shape, permanent scars) instead of changeable clothing, hats, or eyewear.',
      distractorRationales,
      difficulty: 2,
      targetSeconds: 45,
      sortOrder: startObsOrder + observation.length,
    });
  }

  // 246 APCAT Stage 2A Judgement & I–IV Priority Ordering Questions
  const priorityCases = [
    (i, sec) => ({
      subSkill: 'Response Priority Ordering (I–IV)',
      prompt: `On patrol in ${sec} at ${['19:15', '20:40', '22:10', '23:30'][i % 4]}, you and your partner arrive at a volatile domestic disturbance inside a residential hallway. In what exact order should you prioritize your actions?\n• **I.** Determine the legal lease/ownership status of the apartment.\n• **II.** Ensure officer safety and secure/control the immediate physical environment.\n• **III.** Separate the involved parties to obtain independent statements.\n• **IV.** Check for immediate medical injuries or active weapons/threats.`,
      explanation: 'Life & officer safety first (II), immediate medical/weapon checks second (IV), separating parties for calm independent statements third (III), and background civil/lease details last (I).',
      entries: [
        { label: 'II, IV, III, I', rationale: 'Correct — Safety/Control → Medical/Threat Check → Separate Statements → Administrative details.', isCorrect: true },
        { label: 'I, II, III, IV', rationale: 'Checking apartment lease details before ensuring safety risks serious injury.', isCorrect: false },
        { label: 'III, II, IV, I', rationale: 'Taking statements before securing scene safety and checking injuries violates tactical order.', isCorrect: false },
        { label: 'IV, I, II, III', rationale: 'Leaves scene uncontained while gathering civil lease info early.', isCorrect: false },
      ],
    }),
    (i, sec) => ({
      subSkill: 'Response Priority Ordering (I–IV)',
      prompt: `Responding in ${sec} at ${['07:10', '08:35', '17:20', '18:50'][i % 4]}, you are first on scene at a two-car intersection crash on an icy roadway with fuel leaking near one hood and a bleeding passenger. Order your immediate priorities:\n• **I.** Sketch the collision diagram for the traffic report.\n• **II.** Request Fire/EMS and position emergency lighting/flares safely upstream (away from fuel).\n• **III.** Assist occupants away from the fuel hazard and provide immediate first aid.\n• **IV.** Collect witness phone numbers and insurance documentation.`,
      explanation: 'Protect scene & summon Fire/EMS (II), remove victims from immediate fire hazard & render aid (III), gather witness/insurance info (IV), and complete diagrams last (I).',
      entries: [
        { label: 'II, III, IV, I', rationale: 'Correct — Emergency response/scene protection → Life rescue/first aid → Witness collection → Final diagram.', isCorrect: true },
        { label: 'I, IV, III, II', rationale: 'Leaves bleeding occupants beside leaking fuel while drawing diagrams.', isCorrect: false },
        { label: 'IV, III, II, I', rationale: 'Collects insurance papers before calling Fire/EMS or aiding injured passengers.', isCorrect: false },
        { label: 'III, I, IV, II', rationale: 'Delays summoning Fire/EMS until after sketching diagrams.', isCorrect: false },
      ],
    }),
    (i, sec) => ({
      subSkill: 'Response Priority Ordering (I–IV)',
      prompt: `In ${sec} at ${['04:45', '05:15', '05:50', '06:20'][i % 4]}, dispatch sends you to a retail break-and-enter where the back door stands pried open and faint footsteps are still heard inside. Order your response:\n• **I.** Photograph the pried lock and collect store inventory loss lists.\n• **II.** Take cover outside, broadcast containment details, and request backup/K9.\n• **III.** Clear and secure the interior systematically with backup once containment is in place.\n• **IV.** Interview the store owner who unlocked the front entrance.`,
      explanation: 'Never enter an active break-in solo when footsteps indicate an occupant inside: cover & request backup (II), clear safely with backup (III), interview complainant (IV), document loss/photos (I).',
      entries: [
        { label: 'II, III, IV, I', rationale: 'Correct — Containment/Backup → Coordinated Clearing → Witness Interview → Forensic/Inventory Documentation.', isCorrect: true },
        { label: 'III, II, I, IV', rationale: 'Rushing inside solo before establishing containment endangers officer safety.', isCorrect: false },
        { label: 'I, IV, II, III', rationale: 'Stops to photograph locks while an active intruder remains inside.', isCorrect: false },
        { label: 'IV, I, III, II', rationale: 'Delays backup and leaves suspect unchecked.', isCorrect: false },
      ],
    }),
    (i, sec) => {
      const ethicalCase = [
        'a fellow constable asks you to omit from your notes that a handcuffed suspect scraped his forehead slipping on icy steps while walking to the cruiser',
        'a local restaurant owner offers your patrol squad free weekly dinners if you park visibly outside his storefront every Friday night',
        'you witness an off-duty colleague bragging online about looking up an ex-partner’s new address on the police database',
        'a shopkeeper hands you $200 cash found beside a stolen purse and suggests "keeping it for the detachment coffee fund since nobody will prove it was theirs"',
      ][i % 4];
      const shift = ['day', 'evening', 'night', 'weekend'][Math.floor(i / 4) % 4];
      return {
        subSkill: 'Ethical & Professional Judgement',
        prompt: `During a ${shift} shift in ${sec}, ${ethicalCase}. What action upholds Alberta Police Act integrity standards?`,
        explanation: 'Complete truthfulness, zero acceptance of gratuities/favours, strict database privacy, and full property/injury accountability are non-negotiable.',
        entries: [
          { label: 'Refuse firmly, document every factual detail transparently, and report the breach or log the property through official supervisory channels.', rationale: 'Correct — protects public trust, legal admissibility, and personal integrity.', isCorrect: true },
          { label: 'Go along quietly this one time to preserve squad morale and avoid friction.', rationale: 'Complicity in misconduct destroys career credibility and public trust.', isCorrect: false },
          { label: 'Ignore it completely since nobody suffered permanent financial loss.', rationale: 'Passive tolerance enables serious policy and privacy violations.', isCorrect: false },
          { label: 'Handle it informally off the record without writing any notes.', rationale: 'Undocumented informal handling breaches mandatory accountability rules.', isCorrect: false },
        ],
      };
    },
    (i, sec) => {
      const time = ['10:15', '12:40', '14:25', '16:10', '18:05'][i % 5];
      return {
        subSkill: 'Response Priority Ordering (I–IV)',
        prompt: `At ${time} in ${sec}, you encounter an unconscious pedestrian lying beside a snowy bus stop while a small crowd argues over who called 911. Order your immediate actions:\n• **I.** Ask nearby shopkeepers whether exterior cameras recorded the fall.\n• **II.** Assess scene safety, check breathing/pulse, and call EMS immediately.\n• **III.** Administer appropriate first aid and keep the patient warm while clearing space.\n• **IV.** Obtain witness contact details once EMS assumes patient care.`,
        explanation: 'Scene safety & immediate life-saving assessment/EMS activation (II) come first, followed by active first aid (III), witness details once stabilized (IV), and follow-up CCTV canvassing (I).',
        entries: [
          { label: 'II, III, IV, I', rationale: 'Correct — Safety/EMS → First Aid → Witness Contacts → CCTV Follow-up.', isCorrect: true },
          { label: 'I, II, III, IV', rationale: 'Checking shop cameras before checking breathing risks a preventable fatality.', isCorrect: false },
          { label: 'IV, III, II, I', rationale: 'Collecting witness names before rendering medical aid violates duty of care.', isCorrect: false },
          { label: 'III, IV, I, II', rationale: 'Delays summoning EMS until after canvassing.', isCorrect: false },
        ],
      };
    },
    (i, sec) => {
      const time = ['20:05', '21:30', '22:45', '00:15', '01:50'][i % 5];
      return {
        subSkill: 'Response Priority Ordering (I–IV)',
        prompt: `During a ${time} foot patrol in ${sec}, a distressed parent flags you down because their 5-year-old wandered out of a crowded festival tent three minutes ago. Order your priorities:\n• **I.** File the written administrative closure memo at the detachment.\n• **II.** Obtain a crisp physical/clothing description and broadcast an immediate missing-child alert to all units and event security.\n• **III.** Coordinate immediate perimeter checks of exits, water hazards, and nearby vehicles.\n• **IV.** Reunite the child safely, confirm medical welfare, and document key details.`,
        explanation: 'Fast accurate broadcast (II) mobilizes every unit immediately, perimeter/hazard sweep (III) prevents exit or harm, safe reunification/welfare check (IV) follows, and admin closure (I) comes last.',
        entries: [
          { label: 'II, III, IV, I', rationale: 'Correct — Immediate Description Broadcast → Perimeter/Hazard Search → Safe Reunification → Admin Memo.', isCorrect: true },
          { label: 'I, II, III, IV', rationale: 'Writing admin memos before searching wastes the critical first minutes.', isCorrect: false },
          { label: 'III, I, II, IV', rationale: 'Searching alone without broadcasting the description delays wider containment.', isCorrect: false },
          { label: 'IV, III, II, I', rationale: 'Reunification cannot occur before broadcasting and searching.', isCorrect: false },
        ],
      };
    },
    (i, sec) => {
      const time = ['08:20', '11:05', '13:45', '15:30', '17:55'][i % 5];
      const situation = [
        'a driver stopped for speeding insists they are rushing to an emergency room with a child having a severe allergic reaction',
        'two business owners are shouting over a shared snow-removal boundary while customers struggle to enter',
        'a transit rider refuses to leave a bus at the final terminal and appears disoriented in -18°C cold',
        'a teenager caught shoplifting groceries appears terrified and begs you not to call their guardian',
      ][i % 4];
      return {
        subSkill: 'Discretion & Community Safety Judgement',
        prompt: `At ${time} in ${sec}, you respond where ${situation}. What response best reflects sound Alberta police judgement?`,
        explanation: 'Sound policing prioritizes immediate health/safety verification first, applies calm de-escalation, and follows lawful proportional procedures.',
        entries: [
          { label: 'Verify immediate medical or personal safety first, de-escalate calmly, summon EMS or support services if needed, and resolve the matter lawfully and proportionately.', rationale: 'Correct — prioritizes human safety, calm de-escalation, and lawful accountability.', isCorrect: true },
          { label: 'Issue maximum punitive fines immediately without assessing safety or context.', rationale: 'Rigid enforcement that ignores immediate medical or humanitarian risk.', isCorrect: false },
          { label: 'Walk away to avoid getting involved in a messy public situation.', rationale: 'Neglects core duty of care and public-safety mandate.', isCorrect: false },
          { label: 'Use loud intimidating commands right away to force instant obedience.', rationale: 'Unnecessary escalation that increases fear and confrontation.', isCorrect: false },
        ],
      };
    },
    (i, sec) => {
      const time = ['02:10', '03:25', '04:05', '23:15', '01:40'][i % 5];
      return {
        subSkill: 'Response Priority Ordering (I–IV)',
        prompt: `At ${time} in ${sec}, you spot a commercial dumpster fire burning beside a wood-frame apartment stairwell with smoke drifting into ground-floor windows. Order your immediate priorities:\n• **I.** Canvass nearby alleyways for arson witnesses and discarded accelerants.\n• **II.** Radio Fire Department immediately and alert/evacuate endangered apartment residents.\n• **III.** Establish a safe perimeter to keep bystanders clear of smoke and incoming fire trucks.\n• **IV.** Assist Fire investigators with initial timeline notes once the blaze is controlled.`,
        explanation: 'Life safety and Fire dispatch (II) come first, scene perimeter for emergency apparatus (III) second, preserving witness/investigative facts (IV) and follow-up canvassing (I) afterward.',
        entries: [
          { label: 'II, III, IV, I', rationale: 'Correct — Summon Fire & Evacuate → Perimeter Access → Support Fire Investigation → Follow-up Canvass.', isCorrect: true },
          { label: 'I, II, III, IV', rationale: 'Searching alleys for clues while residents breathe smoke endangers lives.', isCorrect: false },
          { label: 'III, IV, II, I', rationale: 'Delays summoning Fire and evacuating residents.', isCorrect: false },
          { label: 'IV, I, III, II', rationale: 'Completely reverses life-safety emergency order.', isCorrect: false },
        ],
      };
    },
  ];

  let jIter = 0;
  while (judgement.length < judgeCount && jIter < judgeCount * 8) {
    const k = Math.floor(jIter / priorityCases.length);
    const sec = ALBERTA_SECTORS[(jIter + k * 5) % ALBERTA_SECTORS.length];
    const item = priorityCases[jIter % priorityCases.length](k, sec);
    jIter++;
    if (!tracker.add(item.prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(item.entries, rng);
    judgement.push({
      id: `q_apcat_jdg_${String(judgement.length + 1).padStart(3, '0')}`,
      examId: 'exam_alberta_apcat',
      sectionId: 'sec_apcat_cognitive',
      questionType: 'sjt',
      competencyTag: 'Police Judgement',
      subSkillTag: item.subSkill,
      prompt: item.prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: item.explanation,
      distractorRationales,
      difficulty: (judgement.length % 3) + 1,
      targetSeconds: 50,
      sortOrder: startJudgeOrder + judgement.length,
    });
  }

  return { judgement, observation };
}

/**
 * 5. BC ETHOS Module 2 — Reading Comprehension & Policy Passage Analysis (120 Qs)
 */
export function generateEthosReadingPassages(count, startOrder, rng, tracker) {
  const results = [];
  const topics = [
    (i, ag) => {
      const mins = 15 + ((i + Math.floor(i / 12)) % 6) * 5;
      const passage = `${ag} Directive 2026-${10 + (i % 80)} establishes procedures for Found Property Intake. Officers receiving found personal items valued above $100 CAD must seal the exhibit inside a tamper-evident pouch, issue a serialized pink receipt to the finder, and enter the item into the Evidence Management System before end of shift. Perishable food items and hazardous compressed canisters are excluded from vault storage and must be photographed, documented in the occurrence log, and disposed of per municipal hazmat rules within ${mins} minutes of intake.`;
      return {
        prompt: `Read the ${ag} Found Property Directive (${mins}-minute hazmat window). Which procedure applies when a citizen turns in a found sealed canister of camping propane fuel?`,
        passage,
        explanation: `Hazardous compressed canisters are explicitly excluded from vault storage and must be photographed, logged, and disposed of per municipal hazmat rules within ${mins} minutes.`,
        entries: [
          { label: `Exclude it from vault storage, photograph and log it in the occurrence report, and dispose of it under municipal hazmat rules within ${mins} minutes.`, rationale: 'Correct — matches the explicit compressed-canister exception in the directive.', isCorrect: true },
          { label: 'Seal the canister inside a tamper-evident pouch and store it inside the main property vault.', rationale: 'Directly violates the exclusion for hazardous compressed canisters.', isCorrect: false },
          { label: 'Return the propane canister immediately to the citizen because it is worth under $100.', rationale: 'Not authorized by the directive.', isCorrect: false },
          { label: 'Wait until the next weekly shift audit before logging the hazardous item.', rationale: `Violates the strict ${mins}-minute hazmat handling rule.`, isCorrect: false },
        ],
      };
    },
    (i, ag) => {
      const radiusM = 100 + ((i + Math.floor(i / 12)) % 6) * 50;
      const passage = `Under ${ag} Missing Persons Protocol (Tier 1 High-Risk), any report involving a missing child under age 12 or an adult with documented dementia triggers an immediate perimeter search within ${radiusM} metres of the last confirmed sighting before expanding outward. Patrol units must verify residence interiors—including closets, crawlspaces, parked vehicles, and fenced backyards—even when relatives insist they already checked. Media photo releases require next-of-kin verification unless an Inspector authorizes an emergency public-safety override.`;
      return {
        prompt: `Under the ${ag} Tier 1 Missing Persons Protocol (${radiusM} m perimeter), a frantic family member reports their 7-year-old missing from a park bench and says, "Don’t bother checking our unlocked minivan or home closets, I already looked twice." What does the protocol strictly require?`,
        passage,
        explanation: `Tier 1 High-Risk applies (child under 12), requiring officers to physically verify interiors, closets, and parked vehicles within the initial ${radiusM} m perimeter even when relatives already checked.`,
        entries: [
          { label: `Trigger Tier 1 High-Risk search within ${radiusM} m AND physically verify the minivan, closets, and home interiors despite the relative’s assurance.`, rationale: 'Correct — explicitly mandated by the Tier 1 verification clause.', isCorrect: true },
          { label: 'Skip checking the minivan and house so officers do not offend the family member.', rationale: 'Violates the explicit mandatory physical verification rule.', isCorrect: false },
          { label: 'Post the child’s photo publicly on social media immediately without next-of-kin or Inspector approval.', rationale: 'Contradicts the explicit authorization clause for media releases.', isCorrect: false },
          { label: 'Wait 24 hours to verify whether the child returns voluntarily.', rationale: 'Tier 1 High-Risk mandates immediate search without delay.', isCorrect: false },
        ],
      };
    },
    (i, ag) => {
      const retentionDays = 30 + ((i + Math.floor(i / 12)) % 6) * 15;
      const passage = `${ag} Body-Worn Video Policy Section 4 requires officers to activate recording immediately upon dispatch to any call for service, traffic stop, or investigative detention. Officers must verbally advise citizens they are being recorded as soon as practical and safe. Recordings classified as "Non-Evidentiary Routine" are purged automatically after ${retentionDays} days, whereas footage linked to any arrest, use-of-force incident, or formal public complaint is locked permanently under Crown disclosure retention.`;
      return {
        prompt: `Under the ${ag} Body-Worn Video Policy (${retentionDays}-day routine retention), an officer records a routine traffic warning and the driver files a formal conduct complaint on Day 12. What must happen to that recording?`,
        passage,
        explanation: 'Any footage linked to a formal public complaint moves out of the routine purge schedule and is locked under Crown disclosure retention.',
        entries: [
          { label: `It must be locked under Crown disclosure retention rather than auto-purged after ${retentionDays} days.`, rationale: 'Correct — formal public complaints override the routine purge schedule.', isCorrect: true },
          { label: `It is deleted automatically on Day ${retentionDays} because the stop originally ended in a warning.`, rationale: 'Ignores the complaint-lock exception.', isCorrect: false },
          { label: 'The officer must erase the clip manually to protect driver privacy.', rationale: 'Unauthorized deletion violates disclosure retention rules.', isCorrect: false },
          { label: 'It should never have been recorded because routine traffic warnings are exempt.', rationale: 'Policy explicitly requires recording on EVERY traffic stop.', isCorrect: false },
        ],
      };
    },
    (i, ag) => {
      const holdHrs = [12, 24, 36, 48, 72][(i + Math.floor(i / 12)) % 5];
      const passage = `${ag} Vehicle Impound Directive Section 7 states that whenever a driver refuses a lawful roadside breath demand, the vehicle must be impounded at an approved municipal tow yard for an initial ${holdHrs}-hour administrative hold. Officers must complete an itemized inventory of visible valuables inside the passenger cabin before the tow truck hooks up, sign the carbon-copy tow slip, and hand the pink driver copy to the motorist (or place it inside their personal property locker if lodged in cells).`;
      return {
        prompt: `Under ${ag} Vehicle Impound Directive Section 7 (${holdHrs}-hour hold), what must the officer complete BEFORE the tow truck hooks up the impounded vehicle?`,
        passage,
        explanation: 'Section 7 explicitly requires completing an itemized inventory of visible cabin valuables BEFORE the tow truck hooks up.',
        entries: [
          { label: 'Complete an itemized inventory of visible valuables inside the passenger cabin and sign the tow slip.', rationale: 'Correct — directly mandated prior to hook-up to protect property accountability.', isCorrect: true },
          { label: `Wait ${holdHrs} hours at the impound yard before filling out any inventory paperwork.`, rationale: 'Violates the pre-hookup inventory mandate.', isCorrect: false },
          { label: 'Discard the pink driver copy if the motorist is lodged in holding cells.', rationale: 'Contradicts the rule requiring placement inside their personal property locker.', isCorrect: false },
          { label: 'Allow a sober passenger to remove items without logging anything on the tow slip.', rationale: 'Fails the itemized documentation rule.', isCorrect: false },
        ],
      };
    },
    (i, ag) => {
      const checkMin = [10, 15, 20, 25, 30][(i + Math.floor(i / 12)) % 5];
      const passage = `${ag} Detention Cell Welfare Policy requires jail guards and arresting officers to conduct physical visual well-being checks of every intoxicated or medically flagged detainee at least once every ${checkMin} minutes, confirming unobstructed chest rise and clear responsiveness rather than relying solely on overhead CCTV monitors. Any sudden vomiting, slurred deterioration, or unresponsiveness requires an immediate paramedic call and direct transfer to hospital clearance before continuing booking.`;
      return {
        prompt: `Under ${ag} Detention Cell Welfare Policy (${checkMin}-minute check cycle), a guard notices an intoxicated detainee lying motionless on CCTV. What does the policy strictly require?`,
        passage,
        explanation: `Guards may NEVER rely solely on CCTV; they must conduct physical visual checks every ${checkMin} minutes confirming chest rise/responsiveness and summon paramedics immediately upon unresponsiveness.`,
        entries: [
          { label: 'Conduct an immediate in-person physical check of breathing and responsiveness, and summon paramedics right away if unresponsive.', rationale: 'Correct — follows both the in-person physical verification and immediate EMS rules.', isCorrect: true },
          { label: `Zoom in on the overhead CCTV camera and wait another ${checkMin} minutes to see if they move.`, rationale: 'Explicitly violates the rule forbidding sole reliance on CCTV.', isCorrect: false },
          { label: 'Finish administrative booking paperwork first before checking the cell.', rationale: 'Endangers detainee life and violates immediate medical response policy.', isCorrect: false },
          { label: 'Ask another detainee in the adjacent cell to shout at them.', rationale: 'Unsafe and violates physical welfare-check standards.', isCorrect: false },
        ],
      };
    },
    (i, ag) => {
      const reviewHrs = [2, 4, 6, 8, 12][(i + Math.floor(i / 12)) % 5];
      const passage = `${ag} Mental Health Act Section 28 Protocol states that when an officer apprehends a person acting in a manner likely to endanger their own safety or that of others, the officer must transport the person directly to a designated emergency hospital physician for assessment—never to a criminal holding cell unless extreme violence prevents safe hospital transit. The officer must remain with the patient until formal triage handover is signed, and submit the written MHA Apprehension Report within ${reviewHrs} hours of release from the hospital.`;
      return {
        prompt: `According to the ${ag} Mental Health Act Section 28 Protocol (${reviewHrs}-hour report window), where must an officer transport a non-violent individual apprehended in acute crisis?`,
        passage,
        explanation: `Under Section 28 Protocol, non-violent individuals apprehended in mental-health crisis must be transported directly to a designated emergency hospital physician, with the officer staying until signed triage handover.`,
        entries: [
          { label: `Directly to a designated emergency hospital physician, remaining until signed triage handover and filing the report within ${reviewHrs} hours.`, rationale: 'Correct — follows every clinical handover and reporting requirement.', isCorrect: true },
          { label: 'To a criminal detention cell overnight until morning court opens.', rationale: 'Directly violates the ban on using holding cells for non-violent MHA apprehensions.', isCorrect: false },
          { label: 'Drop them off at the hospital curb and leave immediately to return to patrol.', rationale: 'Violates the rule requiring the officer to stay until signed triage handover.', isCorrect: false },
          { label: 'Drive them home without medical assessment once they calm down briefly.', rationale: 'Fails mandatory physician assessment under Section 28.', isCorrect: false },
        ],
      };
    },
  ];

  let iter = 0;
  while (results.length < count && iter < count * 8) {
    const k = Math.floor(iter / topics.length);
    const ag = BC_AGENCIES[(iter + k * 5) % BC_AGENCIES.length];
    const item = topics[iter % topics.length](k, ag);
    iter++;
    if (!tracker.add(item.prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(item.entries, rng);
    results.push({
      id: `q_ethos_rc_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_bc_ethos',
      sectionId: 'sec_ethos_mod234',
      questionType: 'mcq',
      competencyTag: 'Reading & Critical Math',
      subSkillTag: 'Policy Reading Comprehension',
      prompt: item.prompt,
      visualData: {
        kind: 'passage_edit',
        title: `${ag} — Official Policy Excerpt`,
        passageText: item.passage,
      },
      options,
      correctAnswer,
      explanation: item.explanation,
      distractorRationales,
      difficulty: (results.length % 3) + 1,
      targetSeconds: 60,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}
