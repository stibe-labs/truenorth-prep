// Deterministic PRNG + SQL formatting + balanced option shuffling for TrueNorth Prep 5,000-Q bank

export function createRng(seed = 20261213) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Given 4 entries `{ label, rationale, isCorrect }` (and optional 5th IDK option),
 * shuffles A-D deterministically so correct answers distribute ~25% across A/B/C/D!
 */
export function buildShuffledMcq(entries, rng, { includeIdk = false } = {}) {
  const shuffled = shuffle(entries, rng);
  const letters = ['A', 'B', 'C', 'D'];
  const options = [];
  const rationales = {};
  let correctAnswer = 'A';

  shuffled.forEach((entry, idx) => {
    const id = letters[idx];
    options.push({ id, label: entry.label });
    rationales[id] = entry.rationale;
    if (entry.isCorrect) correctAnswer = id;
  });

  if (includeIdk) {
    options.push({ id: 'IDK', label: "I don't know (Skip without guessing)" });
    rationales.IDK = 'Official RCMP Language/Memory strategy: skipping avoids guessing confusion on unfamiliar items.';
  }

  return { options, correctAnswer, distractorRationales: rationales };
}

export function sqlEscape(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  return `'${String(val).replace(/'/g, "''")}'`;
}

export function normalizePrompt(prompt) {
  return String(prompt)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .trim();
}

export function questionToSql(q) {
  return `INSERT OR IGNORE INTO questions (id, exam_id, section_id, exhibit_id, question_type, competency_tag, sub_skill_tag, prompt, visual_data_json, options_json, correct_answer, explanation, distractor_rationales_json, difficulty, target_seconds, sort_order, is_active) VALUES (${[
    sqlEscape(q.id),
    sqlEscape(q.examId),
    sqlEscape(q.sectionId),
    sqlEscape(q.exhibitId ?? null),
    sqlEscape(q.questionType),
    sqlEscape(q.competencyTag),
    sqlEscape(q.subSkillTag),
    sqlEscape(q.prompt),
    q.visualData ? sqlEscape(JSON.stringify(q.visualData)) : 'NULL',
    sqlEscape(JSON.stringify(q.options)),
    sqlEscape(q.correctAnswer),
    sqlEscape(q.explanation),
    sqlEscape(JSON.stringify(q.distractorRationales ?? {})),
    q.difficulty ?? 2,
    q.targetSeconds ?? 45,
    q.sortOrder ?? 100,
    1,
  ].join(', ')});`;
}

export function sectionExhibitsUpdateSql(sectionId, exhibitsArray) {
  return `UPDATE exam_sections SET exhibits_json = ${sqlEscape(JSON.stringify(exhibitsArray))} WHERE id = ${sqlEscape(sectionId)};`;
}

export function makeUniqueTracker(initialPrompts = []) {
  const seen = new Set(initialPrompts.map(normalizePrompt));
  return {
    has(prompt) {
      return seen.has(normalizePrompt(prompt));
    },
    add(prompt) {
      const k = normalizePrompt(prompt);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    },
    size() {
      return seen.size;
    },
  };
}
