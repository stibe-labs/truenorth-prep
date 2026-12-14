// Builds clean, modernized 5,000-question refresh migrations (0010 through 0014):
//  - Integrates all 100 exact user-provided Reasoning Skills Qs + 125 crisp Client Service Qs into CBSA OTEE
//  - Integrates 25 official Calgary/Alberta APCAT Traffic Collision Diagram SVG matching Qs
//  - Strips 100% of robotic bracket prefixes across all 5 Canadian exams
//  - Preserves all 71 legacy seeded rows (q_*_01..16) referenced by free demo & historical attempts
import fs from 'node:fs';
import path from 'node:path';
import { generateAllOfficialCbsaQuestions } from './cbsa-official-formats.mjs';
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
  generateOacpStreetMapQuestions,
  generateOperationalMathQuestions,
  generateRcmpSpatialQuestions,
} from './quantitative-and-spatial.mjs';
import {
  generateApcatJudgementAndObservation,
  generateEthosReadingPassages,
  generateOacpSjtQuestions,
  generateRcmpBusinessAndWorkstyle,
} from './scenarios-sjt.mjs';
import { createRng, makeUniqueTracker, questionToSql, sectionExhibitsUpdateSql } from './utils.mjs';

const ROOT = '/Users/pydart/Canada-exam';
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');
const MANIFEST_PATH = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/scratch/bank_manifest.json';

// Extract exact legacy IDs per exam from 0002_seed_canadian_exams.sql
const legacySql = fs.readFileSync(path.join(MIGRATIONS_DIR, '0002_seed_canadian_exams.sql'), 'utf8');
const legacyIdsByExam = {};
for (const m of legacySql.matchAll(/VALUES\s*\('([^']+)',\s*'([^']+)'/g)) {
  if (m[1].startsWith('q_')) {
    (legacyIdsByExam[m[2]] ||= []).push(m[1]);
  }
}

const tracker = makeUniqueTracker();
const rng = createRng(20261214);

// 1. Ontario OACP SSPO (16 legacy + 984 new = 1,000)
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

// 2. CBSA OTEE (16 legacy + 984 official-format + 100 exact user Reasoning Qs + 125 crisp Client Service = 1,000)
const cbsaNew = generateAllOfficialCbsaQuestions(rng, tracker);

// 3. RCMP OEA (15 legacy + 985 new = 1,000)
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
  offset: 45,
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

// 4. Alberta APCAT (12 legacy + 988 new including 25 Traffic Collision Diagram SVGs = 1,000)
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
  offset: 90,
});
const apcatNew = [...apcatBooklet, ...apcatObs, ...apcatJudge, ...apcatMath, ...apcatGrammar, ...apcatVocab];

// 5. BC ETHOS (12 legacy + 988 new = 1,000)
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

function writeRefreshMigration(filename, headerComment, examId, extraPrefixSql, questions) {
  const legacyIds = legacyIdsByExam[examId] ?? [];
  const legacyInClause = legacyIds.map((id) => `'${id}'`).join(', ');
  const deleteSql = `DELETE FROM questions WHERE exam_id = '${examId}' AND id NOT IN (${legacyInClause});`;
  const lines = [
    `-- ${headerComment}`,
    `-- Clean, crisp, zero-robotic-tag refresh migration preserving all ${legacyIds.length} legacy rows.`,
    '',
    deleteSql,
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

writeRefreshMigration(
  '0010_refresh_clean_oacp.sql',
  `TrueNorth Prep — Clean Ontario OACP SSPO Refresh (${oacpNew.length} generated + 16 legacy = ${oacpNew.length + 16})`,
  'exam_oacp_sspo',
  [],
  oacpNew
);

writeRefreshMigration(
  '0011_refresh_clean_cbsa.sql',
  `TrueNorth Prep — Clean CBSA OTEE Refresh w/ 100 Exact Reasoning + 125 Crisp Client Service (${cbsaNew.length} generated + 16 legacy = ${cbsaNew.length + 16})`,
  'exam_cbsa_otee',
  [],
  cbsaNew
);

writeRefreshMigration(
  '0012_refresh_clean_rcmp.sql',
  `TrueNorth Prep — Clean RCMP OEA Refresh (${rcmpNew.length} generated + 15 legacy = ${rcmpNew.length + 15}) + 20 BOLO Exhibits`,
  'exam_rcmp_oea',
  [sectionExhibitsUpdateSql('sec_rcmp_memory', rcmpExhibits)],
  rcmpNew
);

writeRefreshMigration(
  '0013_refresh_clean_apcat.sql',
  `TrueNorth Prep — Clean Alberta APCAT Refresh w/ 25 Traffic Collision Diagram SVGs (${apcatNew.length} generated + 12 legacy = ${apcatNew.length + 12})`,
  'exam_alberta_apcat',
  [sectionExhibitsUpdateSql('sec_apcat_booklet', apcatExhibits)],
  apcatNew
);

writeRefreshMigration(
  '0014_refresh_clean_ethos.sql',
  `TrueNorth Prep — Clean BC ETHOS Refresh (${ethosNew.length} generated + 12 legacy = ${ethosNew.length + 12}) + 20 CCTV Storyboards`,
  'exam_bc_ethos',
  [sectionExhibitsUpdateSql('sec_ethos_mod1', ethosExhibits)],
  ethosNew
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

console.log('=== Clean 5,000-Question Refresh Migration Summary (0010–0014) ===');
for (const [id, info] of Object.entries(manifest.exams)) {
  console.log(`  ${id.padEnd(20)} legacy=${info.legacy}  generated=${info.generated}  TOTAL=${info.total}`);
}
const grandTotal = Object.values(manifest.exams).reduce((s, e) => s + e.total, 0);
console.log(`  GRAND TOTAL ACTIVE QUESTIONS: ${grandTotal}`);
