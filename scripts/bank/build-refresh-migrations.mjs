// Builds 100% Master Blueprint (12 Sections / 82 Subsections) Refresh Migrations 0015 through 0019:
//  - Integrates ALL 14 missing & light general Canadian entrance topics (Pure Letter Patterns, Letter+Number,
//    Must Be False, Classification, SVG Bar Charts, Averages, Money & Change, Reading Main Idea / T-F-NG /
//    Vocab-in-Passage / Order of Events, Antonyms, Sentence Completion, Religious/Cultural Diversity, A1-E5 Grid Maps)
//  - Preserves ALL 100 exact user Reasoning Qs, 25 APCAT Collision SVGs, 60 Memory Exhibits, and all 71 legacy rows!
import fs from 'node:fs';
import path from 'node:path';
import { generateAllOfficialCbsaQuestions } from './cbsa-official-formats.mjs';
import {
  generateAntonymQuestions,
  generateAveragesMeanQuestions,
  generateBarChartQuestions,
  generateCoordGridMapQuestions,
  generateCulturalDiversityQuestions,
  generateGeneralReadingComp60,
  generateMoneyAndChangeQuestions,
  generateSentenceCompletionQuestions,
} from './general-blueprint-fill.mjs';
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

const legacySql = fs.readFileSync(path.join(MIGRATIONS_DIR, '0002_seed_canadian_exams.sql'), 'utf8');
const legacyIdsByExam = {};
for (const m of legacySql.matchAll(/VALUES\s*\('([^']+)',\s*'([^']+)'/g)) {
  if (m[1].startsWith('q_')) {
    (legacyIdsByExam[m[2]] ||= []).push(m[1]);
  }
}

const tracker = makeUniqueTracker();
const rng = createRng(20261215);

// 1. Ontario OACP SSPO (16 legacy + 984 generated = 1,000)
const oacpSpelling = generateOacpSpellingQuestions(375, 100, rng, tracker);
const oacpVocab = generateVocabQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_writing',
  competencyTag: 'Writing & Grammar',
  prefix: 'q_oacp_voc',
  count: 85,
  startOrder: 500,
  rng,
  tracker,
  offset: 0,
});
const oacpSentComp = generateSentenceCompletionQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_writing',
  competencyTag: 'Writing & Grammar',
  prefix: 'q_oacp_sc',
  count: 20,
  startOrder: 590,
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
const oacpMaps = generateOacpStreetMapQuestions(95, 750, rng, tracker);
const oacpCoordGrids = generateCoordGridMapQuestions(25, 850, rng, tracker);
const oacpSjt = generateOacpSjtQuestions(130, 880, rng, tracker);
const oacpDiversity = generateCulturalDiversityQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_problem',
  competencyTag: 'Police Problem Solving',
  prefix: 'q_oacp_div',
  count: 10,
  startOrder: 1015,
  rng,
  tracker,
  offset: 2,
});
const oacpMath = generateOperationalMathQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_problem',
  competencyTag: 'Police Problem Solving',
  prefix: 'q_oacp_mth',
  count: 114,
  startOrder: 1030,
  rng,
  tracker,
  contextRegion: 'Ontario Patrol',
});
const oacpAvg = generateAveragesMeanQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_problem',
  competencyTag: 'Police Problem Solving',
  prefix: 'q_oacp_avg',
  count: 10,
  startOrder: 1150,
  rng,
  tracker,
  offset: 0,
});
const oacpMoney = generateMoneyAndChangeQuestions({
  examId: 'exam_oacp_sspo',
  sectionId: 'sec_oacp_problem',
  competencyTag: 'Police Problem Solving',
  prefix: 'q_oacp_mon',
  count: 10,
  startOrder: 1165,
  rng,
  tracker,
  offset: 0,
});
const oacpNew = [
  ...oacpSpelling,
  ...oacpVocab,
  ...oacpSentComp,
  ...oacpGrammar,
  ...oacpMaps,
  ...oacpCoordGrids,
  ...oacpSjt,
  ...oacpDiversity,
  ...oacpMath,
  ...oacpAvg,
  ...oacpMoney,
];

// 2. CBSA OTEE (16 legacy + 984 generated = 1,000)
const cbsaNew = generateAllOfficialCbsaQuestions(rng, tracker);

// 3. RCMP OEA (15 legacy + 985 generated = 1,000)
const { exhibits: rcmpExhibits, questions: rcmpMemory } = generateRcmpMemoryExhibitsAndQuestions(100, rng, tracker);
const rcmpWordMean = generateVocabQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_language',
  competencyTag: 'Language Comprehension',
  prefix: 'q_rcmp_voc',
  count: 80,
  startOrder: 300,
  rng,
  tracker,
  includeIdk: true,
  offset: 45,
});
const rcmpAntonyms = generateAntonymQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_language',
  competencyTag: 'Language Comprehension',
  prefix: 'q_rcmp_ant',
  count: 20,
  startOrder: 390,
  rng,
  tracker,
  offset: 0,
  includeIdk: true,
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
  count: 147,
  startOrder: 550,
  rng,
  tracker,
  contextRegion: 'RCMP Detachment',
});
const rcmpAvg = generateAveragesMeanQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_numerical',
  competencyTag: 'Numerical Skills',
  prefix: 'q_rcmp_avg',
  count: 10,
  startOrder: 705,
  rng,
  tracker,
  offset: 12,
});
const rcmpMoney = generateMoneyAndChangeQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_numerical',
  competencyTag: 'Numerical Skills',
  prefix: 'q_rcmp_mon',
  count: 10,
  startOrder: 720,
  rng,
  tracker,
  offset: 12,
});
const rcmpCharts = generateBarChartQuestions({
  examId: 'exam_rcmp_oea',
  sectionId: 'sec_rcmp_numerical',
  competencyTag: 'Numerical Skills',
  prefix: 'q_rcmp_cht',
  count: 10,
  startOrder: 735,
  rng,
  tracker,
  offset: 14,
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
  ...rcmpAntonyms,
  ...rcmpAnalogies,
  ...rcmpMath,
  ...rcmpAvg,
  ...rcmpMoney,
  ...rcmpCharts,
  ...rcmpSpatial,
  ...rcmpBusiness,
  ...rcmpWorkstyle,
];

// 4. Alberta APCAT (12 legacy + 988 generated = 1,000)
const { exhibits: apcatExhibits, questions: apcatBooklet } = generateApcatBookletAndObservation(100, rng, tracker);
const { judgement: apcatJudge, observation: apcatObs } = generateApcatJudgementAndObservation(
  232,
  50,
  400,
  320,
  rng,
  tracker
);
const apcatDiversity = generateCulturalDiversityQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_cognitive',
  competencyTag: 'Police Judgement',
  prefix: 'q_apcat_div',
  count: 10,
  startOrder: 660,
  rng,
  tracker,
  offset: 6,
});
const apcatMath = generateOperationalMathQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_analysis',
  competencyTag: 'Problem Analysis',
  prefix: 'q_apcat_ana',
  count: 222,
  startOrder: 700,
  rng,
  tracker,
  contextRegion: 'Alberta Patrol',
});
const apcatAvg = generateAveragesMeanQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_analysis',
  competencyTag: 'Problem Analysis',
  prefix: 'q_apcat_avg',
  count: 10,
  startOrder: 930,
  rng,
  tracker,
  offset: 24,
});
const apcatMoney = generateMoneyAndChangeQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_analysis',
  competencyTag: 'Problem Analysis',
  prefix: 'q_apcat_mon',
  count: 8,
  startOrder: 945,
  rng,
  tracker,
  offset: 24,
});
const apcatCharts = generateBarChartQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_analysis',
  competencyTag: 'Problem Analysis',
  prefix: 'q_apcat_cht',
  count: 10,
  startOrder: 960,
  rng,
  tracker,
  offset: 28,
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
  count: 60,
  startOrder: 1200,
  rng,
  tracker,
  offset: 90,
});
const apcatAntonyms = generateAntonymQuestions({
  examId: 'exam_alberta_apcat',
  sectionId: 'sec_apcat_writing',
  competencyTag: 'Written Communication',
  prefix: 'q_apcat_ant',
  count: 20,
  startOrder: 1270,
  rng,
  tracker,
  offset: 20,
  includeIdk: false,
});
const apcatNew = [
  ...apcatBooklet,
  ...apcatObs,
  ...apcatJudge,
  ...apcatDiversity,
  ...apcatMath,
  ...apcatAvg,
  ...apcatMoney,
  ...apcatCharts,
  ...apcatGrammar,
  ...apcatVocab,
  ...apcatAntonyms,
];

// 5. BC ETHOS (12 legacy + 988 generated = 1,000)
const { exhibits: ethosExhibits, questions: ethosMod1 } = generateEthosStoryboardsAndQuestions(100, rng, tracker);
const ethosPolicyReading = generateEthosReadingPassages(60, 320, rng, tracker);
const ethosGeneralReading = generateGeneralReadingComp60(390, rng, tracker);
const ethosMath = generateOperationalMathQuestions({
  examId: 'exam_bc_ethos',
  sectionId: 'sec_ethos_mod234',
  competencyTag: 'Reading & Critical Math',
  prefix: 'q_ethos_mth',
  count: 112,
  startOrder: 460,
  rng,
  tracker,
  contextRegion: 'BC Municipal',
});
const ethosAvg = generateAveragesMeanQuestions({
  examId: 'exam_bc_ethos',
  sectionId: 'sec_ethos_mod234',
  competencyTag: 'Reading & Critical Math',
  prefix: 'q_ethos_avg',
  count: 6,
  startOrder: 580,
  rng,
  tracker,
  offset: 36,
});
const ethosMoney = generateMoneyAndChangeQuestions({
  examId: 'exam_bc_ethos',
  sectionId: 'sec_ethos_mod234',
  competencyTag: 'Reading & Critical Math',
  prefix: 'q_ethos_mon',
  count: 4,
  startOrder: 590,
  rng,
  tracker,
  offset: 36,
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
  count: 100,
  startOrder: 1100,
  rng,
  tracker,
  offset: 20,
});
const ethosSentComp = generateSentenceCompletionQuestions({
  examId: 'exam_bc_ethos',
  sectionId: 'sec_ethos_mod4',
  competencyTag: 'Report Writing & Editing',
  prefix: 'q_ethos_sc',
  count: 20,
  startOrder: 1210,
  rng,
  tracker,
  offset: 20,
});
const ethosNew = [
  ...ethosMod1,
  ...ethosPolicyReading,
  ...ethosGeneralReading,
  ...ethosMath,
  ...ethosAvg,
  ...ethosMoney,
  ...ethosSummary,
  ...ethosGrammar,
  ...ethosVocab,
  ...ethosSentComp,
];

function writeRefreshMigration(filename, headerComment, examId, extraPrefixSql, questions) {
  const legacyIds = legacyIdsByExam[examId] ?? [];
  const legacyInClause = legacyIds.map((id) => `'${id}'`).join(', ');
  const deleteSql = `DELETE FROM questions WHERE exam_id = '${examId}' AND id NOT IN (${legacyInClause});`;
  const lines = [
    `-- ${headerComment}`,
    `-- 100% 12-Section / 82-Subsection Canadian Blueprint Coverage (preserving all ${legacyIds.length} legacy rows).`,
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
  '0015_complete_82_blueprint_oacp.sql',
  `TrueNorth Prep — Ontario OACP SSPO Complete 82-Subsection Refresh (${oacpNew.length} + 16 = ${oacpNew.length + 16})`,
  'exam_oacp_sspo',
  [],
  oacpNew
);

writeRefreshMigration(
  '0016_complete_82_blueprint_cbsa.sql',
  `TrueNorth Prep — CBSA OTEE Complete 82-Subsection Refresh (${cbsaNew.length} + 16 = ${cbsaNew.length + 16})`,
  'exam_cbsa_otee',
  [],
  cbsaNew
);

writeRefreshMigration(
  '0017_complete_82_blueprint_rcmp.sql',
  `TrueNorth Prep — RCMP OEA Complete 82-Subsection Refresh (${rcmpNew.length} + 15 = ${rcmpNew.length + 15})`,
  'exam_rcmp_oea',
  [sectionExhibitsUpdateSql('sec_rcmp_memory', rcmpExhibits)],
  rcmpNew
);

writeRefreshMigration(
  '0018_complete_82_blueprint_apcat.sql',
  `TrueNorth Prep — Alberta APCAT Complete 82-Subsection Refresh (${apcatNew.length} + 12 = ${apcatNew.length + 12})`,
  'exam_alberta_apcat',
  [sectionExhibitsUpdateSql('sec_apcat_booklet', apcatExhibits)],
  apcatNew
);

writeRefreshMigration(
  '0019_complete_82_blueprint_ethos.sql',
  `TrueNorth Prep — BC ETHOS Complete 82-Subsection Refresh (${ethosNew.length} + 12 = ${ethosNew.length + 12})`,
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

console.log('=== 100% 82-Subsection Complete Blueprint Build Summary (0015–0019) ===');
for (const [id, info] of Object.entries(manifest.exams)) {
  console.log(`  ${id.padEnd(20)} legacy=${info.legacy}  generated=${info.generated}  TOTAL=${info.total}`);
}
const grandTotal = Object.values(manifest.exams).reduce((s, e) => s + e.total, 0);
console.log(`  GRAND TOTAL ACTIVE QUESTIONS: ${grandTotal}`);
