-- ExamBloom PostgreSQL / Supabase Production Reference Schema
-- Hierarchy: categories -> examinations -> subjects -> topics -> mock_tests -> test_sections -> questions -> attempts

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'editor', 'admin')) DEFAULT 'student',
  language_pref TEXT NOT NULL CHECK (language_pref IN ('en', 'hi')) DEFAULT 'en',
  target_exam_id TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 1,
  last_active_date TEXT,
  subscription_plan TEXT NOT NULL DEFAULT 'free',
  subscription_expires_at TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  group_name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'sparkles',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS examinations (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  code TEXT NOT NULL,
  conducting_body TEXT NOT NULL,
  description TEXT NOT NULL,
  is_featured INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'book'
);

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mock_tests (
  id TEXT PRIMARY KEY,
  exam_id TEXT REFERENCES examinations(id) ON DELETE SET NULL,
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  test_type TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'adaptive')),
  duration_minutes INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  total_marks DOUBLE PRECISION NOT NULL,
  marks_per_question DOUBLE PRECISION NOT NULL DEFAULT 2.0,
  negative_marks DOUBLE PRECISION NOT NULL DEFAULT 0.5,
  is_premium INTEGER NOT NULL DEFAULT 0,
  is_live INTEGER NOT NULL DEFAULT 0,
  scheduled_start TEXT,
  scheduled_end TEXT,
  randomize_questions INTEGER NOT NULL DEFAULT 0,
  randomize_options INTEGER NOT NULL DEFAULT 0,
  instructions_en TEXT NOT NULL,
  instructions_hi TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published',
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mock_tests_filters ON mock_tests (exam_id, subject_id, topic_id, test_type, difficulty, is_premium);

CREATE TABLE IF NOT EXISTS test_sections (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  time_limit_minutes INTEGER
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  exam_id TEXT REFERENCES examinations(id) ON DELETE SET NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('mcq_single', 'mcq_multi', 'numerical', 'true_false', 'match', 'passage', 'image')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question_text_en TEXT NOT NULL,
  question_text_hi TEXT NOT NULL DEFAULT '',
  passage_text TEXT,
  image_url TEXT,
  options_json TEXT NOT NULL,
  correct_answer_json TEXT NOT NULL,
  explanation_en TEXT NOT NULL,
  explanation_hi TEXT NOT NULL DEFAULT '',
  marks DOUBLE PRECISION NOT NULL DEFAULT 2.0,
  negative_marks DOUBLE PRECISION NOT NULL DEFAULT 0.5,
  source_type TEXT NOT NULL CHECK (source_type IN ('original', 'pyq_verified', 'ai_reviewed', 'ai_pending')) DEFAULT 'original',
  source_reference TEXT NOT NULL DEFAULT 'Original Practice Bank',
  language TEXT NOT NULL DEFAULT 'bilingual',
  version INTEGER NOT NULL DEFAULT 1,
  content_hash TEXT UNIQUE NOT NULL,
  review_status TEXT NOT NULL CHECK (review_status IN ('approved', 'pending_review', 'rejected')) DEFAULT 'approved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_questions (
  test_id TEXT NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  section_id TEXT REFERENCES test_sections(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (test_id, question_id)
);

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id TEXT NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('in_progress', 'submitted', 'auto_submitted')) DEFAULT 'in_progress',
  started_at TEXT NOT NULL,
  submitted_at TEXT,
  time_taken_seconds INTEGER NOT NULL DEFAULT 0,
  total_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  max_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  incorrect_count INTEGER NOT NULL DEFAULT 0,
  unattempted_count INTEGER NOT NULL DEFAULT 0,
  accuracy_pct DOUBLE PRECISION NOT NULL DEFAULT 0,
  is_eligible_for_leaderboard INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS attempt_answers (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  selected_answer_json TEXT,
  status TEXT NOT NULL CHECK (status IN ('not_visited', 'not_answered', 'answered', 'marked_review', 'answered_marked')) DEFAULT 'not_visited',
  time_spent_seconds INTEGER NOT NULL DEFAULT 0,
  is_correct INTEGER NOT NULL DEFAULT 0,
  marks_awarded DOUBLE PRECISION NOT NULL DEFAULT 0,
  UNIQUE (attempt_id, question_id)
);
