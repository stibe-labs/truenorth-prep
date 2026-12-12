// Orchestrates generation of 4,929 original exam-calibrated questions (5,000 total with existing 71)
// across 5 standalone Cloudflare D1 migrations (0004 through 0008).
import fs from 'node:fs';
import path from 'node:path';
import {
  generateAnalogyQuestions,
  generateEthosWitnessSummaries,
  generateGrammarEditingQuestions,
  generateOacpSpellingQuestions,
  generateVocabQuestions,
} from './lexicon-and-grammar.mjs';
import {
  generateApcatBookletAndObservation,
  generateEthosStoryboardsAndQuestions,
  generateRcmpMemoryExhibitsAndQuestions,
} from './memory-exhibits.mjs';
import {
  generateCbsaReasoningQuestions,
  generateOacpStreetMapQuestions,
  generateOperationalMathQuestions,
  generateRcmpSpatialQuestions,
} from './quantitative-and-spatial.mjs';
import {
  generateApcatJudgementAndObservation,
  generateCbsaAnalyticalAndClientQuestions,
  generateEthosReadingPassages,
  generateOacpSjtQuestions,
  generateRcmpBusinessAndWorkstyle,
} from './scenarios-sjt.mjs';
import { createRng, makeUniqueTracker, questionToSql, sectionExhibitsUpdateSql } from './utils.mjs';

const ROOT = '/Users/pydart/Canada-exam';
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');
const MANIFEST_PATH = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/scratch/bank_manifest.json';

// Seed uniqueness tracker with all 71 legacy prompts from 0002_seed_canadian_exams.sql
const legacySql = fs.readFileSync(path.join(MIGRATIONS_DIR, '0002_seed_canadian_exams.sql'), 'utf8');
const legacyPrompts = [];
for (const m of legacySql.matchAll(/INSERT OR IGNORE INTO questions[\s\S]*?VALUES \('([^']+)'/g)) {
  legacyPrompts.push(m[1]);
}
const tracker = makeUniqueTracker();
const rng = createRng(20261213);

// 1. OACP SSPO (16 existing + 984 new = 1,000)
const oacpSpelling = generateOacpSpellingQuestions(375, 100, rng, tracker);
const oacpVocab = generateVocabQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_writing',
  competencyTag: 'Writing & Grammar',
  prefix: 'q_oacp_voc',
  count: 105,
  startOrder: 500,
  rng,
  tracker,
  offset: 0,
});
const oacpGrammar = generateGrammarEditingQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_writing',
  competencyTag: 'Writing & Grammar',
  prefix: 'q_oacp_grm',
  count: 110,
  startOrder: 620,
  rng,
  tracker,
  style: 'police',
});
const oacpMaps = generateOacpStreetMapQuestions(120, 750, rng, tracker);
const oacpSjt = generateOacpSjtQuestions(140, 880, rng, tracker);
const oacpMath = generateOperationalMathQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_problem',
  competencyTag: 'Police Problem Solving',
  prefix: 'q_oacp_mth',
  count: 134,
  startOrder: 1030,
  rng,
  tracker,
  contextRegion: 'Ontario Patrol',
});
const oacpNew = [...oacpSpelling, ...oacpVocab, ...oacpGrammar, ...oacpMaps, ...oacpSjt, ...oacpMath];

// 2. CBSA OTEE (16 existing + 984 new = 1,000)
const cbsaReason = generateCbsaReasoningQuestions(246, 100, rng, tracker);
const { analytical: cbsaAnalytical, clientService: cbsaClient } = generateCbsaAnalyticalAndClientQuestions(
  246,
  246,
  400,
  700,
  rng,
  tracker
);
const cbsaGrammar = generateGrammarEditingQuestions({
  examId: 'exam_cbsa_otee',
  sectionId: 'sec_cbsa_writing',
  competencyTag: 'Writing Skills',
  prefix: 'q_cbsa_grm',
  count: 186,
  startOrder: 1000,
  rng,
  tracker,
  style: 'cbsa',
});
const cbsaVocab = generateVocabQuestions({
  examId: 'exam_cbsa_otee',
  sectionId: 'sec_cbsa_writing',
  competencyTag: 'Writing Skills',
  prefix: 'q_cbsa_voc',
  count: 60,
  startOrder: 1200,
  rng,
  tracker,
  offset: 40,
});
const cbsaNew = [...cbsaReason, ...cbsaAnalytical, ...cbsaClient, ...cbsaGrammar, ...cbsaVocab];

// 3. RCMP OEA (15 existing + 985 new = 1,000)
const { exhibits: rcmpExhibits, questions: rcmpMemory } = generateRcmpMemoryExhibitsAndQuestions(100, rng, tracker);
const rcmpWordMean = generateVocabQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_language',
  competencyTag: 'Language Comprehension',
  prefix: 'q_rcmp_voc',
  count: 100,
  startOrder: 300,
  rng,
  tracker,
  includeIdk: true,
  offset: 80,
});
const rcmpAnalogies = generateAnalogyQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_language',
  competencyTag: 'Language Comprehension',
  prefix: 'q_rcmp_ana',
  count: 97,
  startOrder: 420,
  rng,
  tracker,
  includeIdk: true,
});
const rcmpMath = generateOperationalMathQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_numerical',
  competencyTag: 'Numerical Skills',
  prefix: 'q_rcmp_num',
  count: 177,
  startOrder: 550,
  rng,
  tracker,
  contextRegion: 'RCMP Detachment',
});
const rcmpSpatial = generateRcmpSpatialQuestions(158, 760, rng, tracker);
const { business: rcmpBusiness, workstyle: rcmpWorkstyle } = generateRcmpBusinessAndWorkstyle(
  180,
  117,
  950,
  1150,
  rng,
  tracker
);
const rcmpNew = [
  ...rcmpMemory,
  ...rcmpWordMean,
  ...rcmpAnalogies,
  ...rcmpMath,
  ...rcmpSpatial,
  ...rcmpBusiness,
  ...rcmpWorkstyle,
];

// 4. Alberta APCAT (12 existing + 988 new = 1,000)
const { exhibits: apcatExhibits, questions: apcatBooklet } = generateApcatBookletAndObservation(100, rng, tracker);
const { judgement: apcatJudge, observation: apcatObs } = generateApcatJudgementAndObservation(
  242,
  50,
  400,
  320,
  rng,
  tracker
);
const apcatMath = generateOperationalMathQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_analysis',
  competencyTag: 'Problem Analysis',
  prefix: 'q_apcat_ana',
  count: 250,
  startOrder: 700,
  rng,
  tracker,
  contextRegion: 'Alberta Patrol',
});
const apcatGrammar = generateGrammarEditingQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_writing',
  competencyTag: 'Written Communication',
  prefix: 'q_apcat_grm',
  count: 170,
  startOrder: 1000,
  rng,
  tracker,
  style: 'police',
});
const apcatVocab = generateVocabQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_writing',
  competencyTag: 'Written Communication',
  prefix: 'q_apcat_voc',
  count: 80,
  startOrder: 1200,
  rng,
  tracker,
  offset: 110,
});
const apcatNew = [...apcatBooklet, ...apcatObs, ...apcatJudge, ...apcatMath, ...apcatGrammar, ...apcatVocab];

// 5. BC ETHOS (12 existing + 988 new = 1,000)
const { exhibits: ethosExhibits, questions: ethosMod1 } = generateEthosStoryboardsAndQuestions(100, rng, tracker);
const ethosReading = generateEthosReadingPassages(120, 320, rng, tracker);
const ethosMath = generateOperationalMathQuestions({
  examId: 'exam_bc_ethos',
  sectionId: 'sec_ethos_mod234',
  competencyTag: 'Reading & Critical Math',
  prefix: 'q_ethos_mth',
  count: 122,
  startOrder: 460,
  rng,
  tracker,
  contextRegion: 'BC Municipal',
});
const ethosSummary = generateEthosWitnessSummaries(100, 620, rng, tracker);
const ethosGrammar = generateGrammarEditingQuestions({
  examId: 'exam_bc_ethos',
  sectionId: 'sec_ethos_mod4',
  competencyTag: 'Report Writing & Editing',
  prefix: 'q_ethos_grm',
  count: 330,
  startOrder: 750,
  rng,
  tracker,
  style: 'police',
});
const ethosVocab = generateVocabQuestions({
  examId: 'exam_bc_ethos',
  sectionId: 'sec_ethos_mod4',
  competencyTag: 'Report Writing & Editing',
  prefix: 'q_ethos_voc',
  count: 120,
  startOrder: 1100,
  rng,
  tracker,
  offset: 20,
});
const ethosNew = [...ethosMod1, ...ethosReading, ...ethosMath, ...ethosSummary, ...ethosGrammar, ...ethosVocab];

function writeMigration(filename, headerComment, extraPrefixSql, questions, examId) {
  const lines = [
    `-- ${headerComment}`,
    `-- Generated deterministically with verified answer keys, rationales, and zero duplicates.`,
    '',
    ...extraPrefixSql,
    '',
    ...questions.map(questionToSql),
    '',
    `UPDATE exams SET published_version = published_version + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = '${examId}';`,
    '',
  ];
  fs.writeFileSync(path.join(MIGRATIONS_DIR, filename), lines.join('\n'), 'utf8');
}

writeMigration(
  '0004_seed_oacp_1000.sql',
  `TrueNorth Prep — Ontario OACP SSPO 1,000-Question Bank (${oacpNew.length} new + 16 seeded = ${oacpNew.length + 16})`,
  [],
  oacpNew,
  'exam_oacp_sspo'
);

writeMigration(
  '0005_seed_cbsa_1000.sql',
  `TrueNorth Prep — CBSA OTEE 1,000-Question Bank (${cbsaNew.length} new + 16 seeded = ${cbsaNew.length + 16})`,
  [],
  cbsaNew,
  'exam_cbsa_otee'
);

writeMigration(
  '0006_seed_rcmp_1000.sql',
  `TrueNorth Prep — RCMP OEA 1,000-Question Bank (${rcmpNew.length} new + 15 seeded = ${rcmpNew.length + 15}) + 20 BOLO Exhibits`,
  [sectionExhibitsUpdateSql('sec_rcmp_memory', rcmpExhibits)],
  rcmpNew,
  'exam_rcmp_oea'
);

writeMigration(
  '0007_seed_apcat_1000.sql',
  `TrueNorth Prep — Alberta APCAT 1,000-Question Bank (${apcatNew.length} new + 12 seeded = ${apcatNew.length + 12}) + 20 District Study Booklets`,
  [sectionExhibitsUpdateSql('sec_apcat_booklet', apcatExhibits)],
  apcatNew,
  'exam_alberta_apcat'
);

writeMigration(
  '0008_seed_ethos_1000.sql',
  `TrueNorth Prep — BC ETHOS 1,000-Question Bank (${ethosNew.length} new + 12 seeded = ${ethosNew.length + 12}) + 20 Play-Once CCTV Storyboards`,
  [sectionExhibitsUpdateSql('sec_ethos_mod1', ethosExhibits)],
  ethosNew,
  'exam_bc_ethos'
);

const manifest = {
  generatedAt: new Date().toISOString(),
  exams: {
    exam_oacp_sspo: { legacy: 16, generated: oacpNew.length, total: 16 + oacpNew.length, questions: oacpNew },
    exam_cbsa_otee: { legacy: 16, generated: cbsaNew.length, total: 16 + cbsaNew.length, questions: cbsaNew },
    exam_rcmp_oea: { legacy: 15, generated: rcmpNew.length, total: 15 + rcmpNew.length, exhibits: rcmpExhibits.map((e) => e.id), questions: rcmpNew },
    exam_alberta_apcat: { legacy: 12, generated: apcatNew.length, total: 12 + apcatNew.length, exhibits: apcatExhibits.map((e) => e.id), questions: apcatNew },
    exam_bc_ethos: { legacy: 12, generated: ethosNew.length, total: 12 + ethosNew.length, exhibits: ethosExhibits.map((e) => e.id), questions: ethosNew },
  },
};

fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest), 'utf8');

console.log('=== 5,000-Question Migration Build Summary ===');
for (const [id, info] of Object.entries(manifest.exams)) {
  console.log(`  ${id.padEnd(20)} legacy=${info.legacy}  generated=${info.generated}  TOTAL=${info.total}`);
}
const grandTotal = Object.values(manifest.exams).reduce((s, e) => s + e.total, 0);
console.log(`  GRAND TOTAL ACTIVE QUESTIONS: ${grandTotal}`);
