-- TrueNorth Prep — Cloudflare D1 Initial Schema (12 Normalized Tables + Composite Indexes)
-- Strict types, integer CAD minor units (cents), ISO-8601 UTC timestamps, zero plain passwords.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'fr')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_users_role_active ON users(role, is_active);

-- Immutable consent audit log (PIPEDA + Quebec Law 25)
CREATE TABLE IF NOT EXISTS user_consents (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN ('tos_privacy', 'marketing', 'cookies')),
  policy_version TEXT NOT NULL,
  granted INTEGER NOT NULL CHECK (granted IN (0, 1)),
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_user_consents_user_type ON user_consents(user_id, consent_type, created_at DESC);

-- Server-verified sessions with JTI revocation + single-session concurrency support
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  jti TEXT NOT NULL UNIQUE,
  token_hash TEXT NOT NULL UNIQUE,
  ip_address TEXT,
  user_agent TEXT,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_expires ON sessions(user_id, expires_at DESC);

-- Exam catalog (integer CAD cents, strict pass rules, versioning for KV cache invalidation)
CREATE TABLE IF NOT EXISTS exams (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'fr')),
  title TEXT NOT NULL,
  short_title TEXT NOT NULL,
  agency TEXT NOT NULL,
  province TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  access_days INTEGER NOT NULL DEFAULT 180 CHECK (access_days > 0),
  official_question_count INTEGER NOT NULL CHECK (official_question_count > 0),
  official_duration_minutes INTEGER NOT NULL CHECK (official_duration_minutes > 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  pass_threshold_pct REAL NOT NULL DEFAULT 70 CHECK (pass_threshold_pct >= 0 AND pass_threshold_pct <= 100),
  competency_min_pct REAL CHECK (competency_min_pct IS NULL OR (competency_min_pct >= 0 AND competency_min_pct <= 100)),
  negative_marking_penalty REAL NOT NULL DEFAULT 0 CHECK (negative_marking_penalty >= 0 AND negative_marking_penalty <= 1),
  retake_wait_label TEXT NOT NULL DEFAULT 'Varies by agency',
  highlights_json TEXT NOT NULL DEFAULT '[]',
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  published_version INTEGER NOT NULL DEFAULT 1,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_exams_published_featured ON exams(is_published, is_featured DESC, slug);

-- Exam sections (standard, timed visual memory, study booklet, play-once storyboard, workstyle)
CREATE TABLE IF NOT EXISTS exam_sections (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  competency_key TEXT NOT NULL,
  section_type TEXT NOT NULL DEFAULT 'standard' CHECK (section_type IN ('standard', 'memory_image', 'memory_text', 'memory_video', 'workstyle')),
  instructions TEXT NOT NULL DEFAULT '',
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  study_seconds INTEGER NOT NULL DEFAULT 0 CHECK (study_seconds >= 0),
  delay_seconds INTEGER NOT NULL DEFAULT 0 CHECK (delay_seconds >= 0),
  per_question_seconds INTEGER CHECK (per_question_seconds IS NULL OR per_question_seconds > 0),
  stimulus_json TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_exam_sections_exam_order ON exam_sections(exam_id, sort_order ASC);

-- Questions bank (9 archetypes, rich visual payloads & distractor rationales)
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  section_id TEXT NOT NULL REFERENCES exam_sections(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'yes_no', 'map_mcq', 'memory_recall', 'sjt', 'sjt_most_least', 'likert', 'editing_mcq')),
  competency_tag TEXT NOT NULL,
  sub_skill_tag TEXT NOT NULL,
  prompt TEXT NOT NULL,
  visual_data_json TEXT,
  options_json TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  distractor_rationales_json TEXT NOT NULL DEFAULT '{}',
  difficulty INTEGER NOT NULL DEFAULT 2 CHECK (difficulty IN (1, 2, 3)),
  target_seconds INTEGER NOT NULL DEFAULT 45 CHECK (target_seconds > 0),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_questions_exam_section_order ON questions(exam_id, section_id, is_active, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_questions_exam_competency ON questions(exam_id, competency_tag, is_active);

-- Orders ledger (integer CAD cents, business-derived idempotency key)
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  package_type TEXT NOT NULL CHECK (package_type IN ('single', 'bundle_all')),
  exam_id TEXT REFERENCES exams(id) ON DELETE SET NULL,
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent_id TEXT,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  tax_cents INTEGER NOT NULL DEFAULT 0 CHECK (tax_cents >= 0),
  currency TEXT NOT NULL DEFAULT 'CAD',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded', 'disputed')),
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  paid_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_orders_user_created ON orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(status, created_at DESC);

-- Active student entitlements per exam
CREATE TABLE IF NOT EXISTS entitlements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  starts_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_entitlements_user_exam_exp ON entitlements(user_id, exam_id, status, expires_at DESC);

-- Exam attempts with server-authoritative deadlines & JSON analytics snapshot
CREATE TABLE IF NOT EXISTS exam_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('exam', 'practice', 'weak_drill', 'demo')),
  auto_advance_seconds INTEGER,
  negative_marking_enabled INTEGER NOT NULL DEFAULT 0 CHECK (negative_marking_enabled IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'expired')),
  started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  expires_at TEXT NOT NULL,
  completed_at TEXT,
  raw_score REAL NOT NULL DEFAULT 0,
  adjusted_score REAL NOT NULL DEFAULT 0,
  max_score REAL NOT NULL DEFAULT 0,
  percentage REAL NOT NULL DEFAULT 0,
  passed INTEGER NOT NULL DEFAULT 0 CHECK (passed IN (0, 1)),
  avg_seconds_per_q REAL NOT NULL DEFAULT 0,
  checkpoint_json TEXT,
  analytics_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_started ON exam_attempts(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_user_exam_started ON exam_attempts(user_id, exam_id, started_at DESC);

-- Per-question attempt answers
CREATE TABLE IF NOT EXISTS attempt_answers (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  selected_answer TEXT,
  is_correct INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0, 1)),
  is_skipped INTEGER NOT NULL DEFAULT 0 CHECK (is_skipped IN (0, 1)),
  is_flagged INTEGER NOT NULL DEFAULT 0 CHECK (is_flagged IN (0, 1)),
  time_spent_ms INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_ms >= 0),
  error_category TEXT NOT NULL DEFAULT 'correct' CHECK (error_category IN ('correct', 'skipped', 'time_trap', 'rushed_error', 'distractor_trap'))
);

CREATE INDEX IF NOT EXISTS idx_attempt_answers_attempt_q ON attempt_answers(attempt_id, question_id);

-- FSRS Spaced Repetition cards per user + question/competency
CREATE TABLE IF NOT EXISTS fsrs_cards (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  competency_tag TEXT NOT NULL,
  stability REAL NOT NULL DEFAULT 1.0,
  difficulty REAL NOT NULL DEFAULT 5.0,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  due_at TEXT NOT NULL,
  last_reviewed_at TEXT NOT NULL,
  UNIQUE(user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_fsrs_user_due ON fsrs_cards(user_id, due_at ASC);
CREATE INDEX IF NOT EXISTS idx_fsrs_user_exam_due ON fsrs_cards(user_id, exam_id, due_at ASC);

-- Durable Webhook Inbox (idempotent payment fulfillment)
CREATE TABLE IF NOT EXISTS webhook_events (
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'dlq')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  processed_at TEXT,
  PRIMARY KEY (provider, event_id)
);

-- Security Audit Log (27-Pillar Observability)
CREATE TABLE IF NOT EXISTS security_audit_logs (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  actor_user_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_type_created ON security_audit_logs(event_type, created_at DESC);
