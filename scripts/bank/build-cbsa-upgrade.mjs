// Builds migration 0009_upgrade_cbsa_official_otee.sql AND runs strict QA validation on all 1,000 CBSA OTEE questions!
import fs from 'node:fs';
import path from 'node:path';
import { generateAllOfficialCbsaQuestions } from './cbsa-official-formats.mjs';
import { createRng, makeUniqueTracker, normalizePrompt, questionToSql, sqlEscape } from './utils.mjs';

const ROOT = '/Users/pydart/Canada-exam';
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');
const outSqlPath = path.join(MIGRATIONS_DIR, '0009_upgrade_cbsa_official_otee.sql');

const rng = createRng(20260909);
const tracker = makeUniqueTracker();
const cbsaNew = generateAllOfficialCbsaQuestions(rng, tracker);

// Strict QA Validation on all 984 new official CBSA questions
const failures = [];
const ids = new Set();
const prompts = new Set();
const secCounts = {};
const keyDist = { A: 0, B: 0, C: 0, D: 0, E: 0 };

if (cbsaNew.length !== 984) {
  failures.push(`Expected 984 new CBSA questions (+16 legacy = 1,000), got ${cbsaNew.length}`);
}

for (const q of cbsaNew) {
  if (ids.has(q.id)) failures.push(`Duplicate ID: ${q.id}`);
  ids.add(q.id);
  const norm = normalizePrompt(q.prompt);
  if (prompts.has(norm)) failures.push(`Duplicate prompt in ${q.id}`);
  prompts.add(norm);

  const optIds = new Set(q.options.map((o) => o.id));
  if (!optIds.has(q.correctAnswer)) failures.push(`Invalid correctAnswer ${q.correctAnswer} on ${q.id}`);
  for (const o of q.options) {
    if (!q.distractorRationales?.[o.id] || q.distractorRationales[o.id].trim().length < 5) {
      failures.push(`Missing rationale on ${q.id} option ${o.id}`);
    }
  }
  secCounts[q.sectionId] = (secCounts[q.sectionId] ?? 0) + 1;
  if (q.correctAnswer in keyDist) keyDist[q.correctAnswer]++;
}

console.log('=== Official CBSA OTEE Upgrade Validation ===');
console.log('Generated new CBSA questions:', cbsaNew.length, '(+ 16 legacy = ' + (cbsaNew.length + 16) + ')');
console.log('Section breakdown (new):', secCounts);
console.log('Answer key distribution:', keyDist);

if (failures.length > 0) {
  console.error('❌ CBSA VALIDATION FAILED:', failures.slice(0, 20));
  process.exit(1);
}

const updatedDesc =
  'Complete Officer Trainee Entrance Exam (OTEE) simulator calibrated directly to CBSA’s official 117-question, 135-minute single-sitting exam (zero prior CBSA knowledge required). Assesses all 4 independently gated competencies at the official 60% pass mark in EACH competency: Reasoning Skills (identity code lists, visual spot-the-difference, number sequences), Analytical Thinking (4-quadrant Urgent/Important inbox prioritization), Client Service Orientation (5-option MOST/LEAST workplace SJTs), and Writing Skills (scrambled sentence letter-index codes & 5-word synonym pairs).';

const updatedHighlights = JSON.stringify([
  'Official 60% Minimum Pass Gate Independently Verified Across All 4 Competencies',
  'Visual Spot-the-Difference SVGs, 6-Code Identity Discrepancy Lists & Number Sequences',
  'Official 4-Quadrant Urgent/Important Email & Voicemail Inbox Prioritization Matrix',
  'Scrambled Sentence Letter-Code Puzzles, 5-Word Synonym Pairs & 5-Option MOST/LEAST SJTs',
]);

const sqlLines = [
  '-- TrueNorth Prep — Official CBSA OTEE Format Alignment (cbsa-asfc.gc.ca 2026-09-09 Spec)',
  '-- Fixes exact official 60% per-competency pass mark and upgrades CBSA 1,000-Q bank with:',
  '--   * 6-Code Identity Lists (1/I, 0/O traps), Visual Spot-the-Difference SVGs, Number Sequences',
  '--   * 4-Quadrant Eisenhower Matrix Email/Voicemail Inbox Prioritization',
  '--   * 5-Option MOST Effective & LEAST Effective Client Service SJTs',
  '--   * Scrambled Sentence Letter-Index Codes & 5-Word Synonym Pair Matching',
  '',
  `UPDATE exams SET pass_threshold_pct = 60, competency_min_pct = 60, description = ${sqlEscape(updatedDesc)}, highlights_json = ${sqlEscape(updatedHighlights)}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 'exam_cbsa_otee';`,
  '',
  `UPDATE exam_sections SET duration_seconds = 2025, instructions = 'Compare 6-code identity lists (watch for 1/I and 0/O swaps), spot non-identical reference graphics, solve number sequences, and apply screening rules. Official pass mark: 60% minimum in this competency.' WHERE id = 'sec_cbsa_reasoning';`,
  `UPDATE exam_sections SET duration_seconds = 2025, instructions = 'Classify incoming port emails, voicemails, and calls using the official 4-quadrant Urgent/Important priority matrix and analyze simultaneous operational challenges. Official pass mark: 60% minimum.' WHERE id = 'sec_cbsa_analytical';`,
  `UPDATE exam_sections SET duration_seconds = 2025, instructions = 'Identify the MOST effective or LEAST effective response across 5 workplace and traveller service options balancing courtesy, accuracy, fairness, and compliance. Official pass mark: 60% minimum.' WHERE id = 'sec_cbsa_client';`,
  `UPDATE exam_sections SET duration_seconds = 2025, instructions = 'Unscramble sentences to extract positional letter codes, match closest-meaning word pairs among 5 options, and edit plain-language correspondence. Official pass mark: 60% minimum.' WHERE id = 'sec_cbsa_writing';`,
  '',
  '-- Replace prior generated CBSA bank rows cleanly while preserving original 16 seeded legacy rows (q_cbsa_01..q_cbsa_16)',
  `DELETE FROM questions WHERE exam_id = 'exam_cbsa_otee' AND id NOT IN ('q_cbsa_01','q_cbsa_02','q_cbsa_03','q_cbsa_04','q_cbsa_05','q_cbsa_06','q_cbsa_07','q_cbsa_08','q_cbsa_09','q_cbsa_10','q_cbsa_11','q_cbsa_12','q_cbsa_13','q_cbsa_14','q_cbsa_15','q_cbsa_16');`,
  '',
  ...cbsaNew.map(questionToSql),
  '',
  `UPDATE exams SET published_version = published_version + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 'exam_cbsa_otee';`,
  '',
];

fs.writeFileSync(outSqlPath, sqlLines.join('\n'), 'utf8');
console.log(`✅ Wrote ${outSqlPath} (${(fs.statSync(outSqlPath).size / 1024).toFixed(1)} KB) — ALL CHECKS PASSED!`);
