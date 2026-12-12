-- TrueNorth Prep — Scale Architecture Migration for 5,000-Question Bank (1,000 per Exam)
-- Adds deterministic attempt sampling persistence, multi-exhibit memory bindings,
-- official 6-section RCMP alignment, and full Alberta APCAT / BC ETHOS module splits.

-- 1. Persist exact sampled question IDs & chosen memory exhibits per attempt (accurate resume + blank grading)
ALTER TABLE exam_attempts ADD COLUMN question_ids_json TEXT;
ALTER TABLE exam_attempts ADD COLUMN exhibit_map_json TEXT;

-- 2. Bind memory recall questions strictly to their matching BOLO / Booklet / CCTV exhibit
ALTER TABLE questions ADD COLUMN exhibit_id TEXT;
CREATE INDEX IF NOT EXISTS idx_questions_exam_section_exhibit
  ON questions(exam_id, section_id, exhibit_id, is_active);

-- 3. Multi-exhibit pool JSON on memory sections (backward-compatible with stimulus_json)
ALTER TABLE exam_sections ADD COLUMN exhibits_json TEXT;

-- 4. Tag existing seeded memory questions with their initial Exhibit #1 IDs
UPDATE questions SET exhibit_id = 'rcmp_lineup_1'
 WHERE exam_id = 'exam_rcmp_oea' AND section_id = 'sec_rcmp_memory' AND exhibit_id IS NULL;

UPDATE questions SET exhibit_id = 'apcat_booklet_1'
 WHERE exam_id = 'exam_alberta_apcat' AND section_id = 'sec_apcat_booklet' AND exhibit_id IS NULL;

UPDATE questions SET exhibit_id = 'ethos_scene_1'
 WHERE exam_id = 'exam_bc_ethos' AND section_id = 'sec_ethos_mod1' AND exhibit_id IS NULL;

-- 5. Align official durations for Full Mock exams
UPDATE exams SET duration_seconds = 2100 WHERE id = 'exam_oacp_sspo';
UPDATE exams SET duration_seconds = 8100 WHERE id = 'exam_cbsa_otee';
UPDATE exams SET duration_seconds = 3900 WHERE id = 'exam_rcmp_oea';
UPDATE exams SET duration_seconds = 8100 WHERE id = 'exam_alberta_apcat';
UPDATE exams SET duration_seconds = 10800 WHERE id = 'exam_bc_ethos';

-- 6. Official 6-Section RCMP OEA Alignment (add Section 5 Business Reasoning; Workstyle becomes Section 6)
UPDATE exam_sections SET sort_order = 6, title = 'Section 6 — Workstyle Preference (Consistency Check)'
 WHERE id = 'sec_rcmp_workstyle';

INSERT OR IGNORE INTO exam_sections
  (id, exam_id, title, competency_key, section_type, instructions, duration_seconds, study_seconds, delay_seconds, per_question_seconds, stimulus_json, sort_order)
VALUES
  ('sec_rcmp_business', 'exam_rcmp_oea', 'Section 5 — Business Reasoning (Logic & Case Deduction)', 'Business Reasoning', 'standard',
   'Analyze workplace policies, detachment schedules, operational reports, and deductive rules to determine the single most logically sound conclusion.',
   660, 0, 0, 50, NULL, 5);

-- 7. Alberta APCAT Official Competency Split (Booklet/Observation, Judgment, Problem Analysis, Written Communication)
UPDATE exam_sections
   SET title = 'Stage 2A — Police Judgement & Priority Ordering',
       competency_key = 'Police Judgement',
       instructions = 'Evaluate active patrol scenarios and prioritize police response actions (I–IV) according to life safety, legal authority, and de-escalation standards.'
 WHERE id = 'sec_apcat_cognitive';

INSERT OR IGNORE INTO exam_sections
  (id, exam_id, title, competency_key, section_type, instructions, duration_seconds, study_seconds, delay_seconds, per_question_seconds, stimulus_json, sort_order)
VALUES
  ('sec_apcat_analysis', 'exam_alberta_apcat', 'Stage 2B — Problem Analysis, Alibi Logic & Patrol Math', 'Problem Analysis', 'standard',
   'Solve relational logic puzzles, suspect alibi timelines, data comparisons, and non-calculator speed/distance/percentage calculations.',
   2400, 0, 0, 60, NULL, 3),
  ('sec_apcat_writing', 'exam_alberta_apcat', 'Stage 2C — Written Communication & Report Usage', 'Written Communication', 'standard',
   'Identify grammatically sound, concise, court-ready Canadian police report phrasing, accurate vocabulary, and error-free mechanics.',
   2100, 0, 0, 50, NULL, 4);

-- 8. BC ETHOS Official 4-Module Split (20% Mod 1, 25% Mod 2, 10% Mod 3, 45% Mod 4)
UPDATE exam_sections
   SET title = 'Module 2 — Reading Comprehension, Critical Thinking & Math (25 Marks)',
       competency_key = 'Reading & Critical Math',
       instructions = 'Analyze policing passages, incident timelines, 24-hour clock schedules, and non-calculator ratios, fractions, and percentages.'
 WHERE id = 'sec_ethos_mod234';

INSERT OR IGNORE INTO exam_sections
  (id, exam_id, title, competency_key, section_type, instructions, duration_seconds, study_seconds, delay_seconds, per_question_seconds, stimulus_json, sort_order)
VALUES
  ('sec_ethos_mod3', 'exam_bc_ethos', 'Module 3 — Witness Statement Summarization (10 Marks)', 'Witness Summarization', 'standard',
   'Distill rambling or emotional witness statements into crisp, objective police summaries containing only verified Who, What, When, Where, and How facts.',
   1200, 0, 0, 75, NULL, 3),
  ('sec_ethos_mod4', 'exam_bc_ethos', 'Module 4 — Report Writing & Editing Skills (45 Marks)', 'Report Writing & Editing', 'standard',
   'Spot and correct grammar, apostrophe, agreement, tense, punctuation, homophone, and spelling errors in draft BC municipal police incident reports.',
   4500, 0, 0, 55, NULL, 4);
