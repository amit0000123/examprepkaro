import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { SEED_CATEGORIES, SEED_EXAMINATIONS, SEED_SUBJECTS } from "./seed-catalog";
import { SEED_QUESTIONS } from "./seed-questions";
import type { TestType } from "./types";

const DB_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "exambloom-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "exambloom.db");

declare global {
  var __exambloomDb: DatabaseSync | undefined;
  var __exambloomSeeded: boolean | undefined;
}

export function hashPassword(password: string, existingSalt?: string): string {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function computeQuestionHash(text: string, optionsJson: string): string {
  return crypto
    .createHash("sha256")
    .update(`${text.trim().toLowerCase()}::${optionsJson}`)
    .digest("hex")
    .slice(0, 24);
}

export function toPlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function getDb(): DatabaseSync {
  if (!global.__exambloomDb) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    initSchema(db);
    global.__exambloomDb = db;
  }
  if (!global.__exambloomSeeded) {
    seedDatabase(global.__exambloomDb);
    global.__exambloomSeeded = true;
  }
  return global.__exambloomDb;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      language_pref TEXT NOT NULL DEFAULT 'en',
      target_exam_id TEXT,
      points INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 1,
      last_active_date TEXT,
      subscription_plan TEXT NOT NULL DEFAULT 'free',
      subscription_expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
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
      difficulty TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      total_marks REAL NOT NULL,
      marks_per_question REAL NOT NULL DEFAULT 2.0,
      negative_marks REAL NOT NULL DEFAULT 0.5,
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
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_mock_tests_exam ON mock_tests(exam_id);
    CREATE INDEX IF NOT EXISTS idx_mock_tests_subject ON mock_tests(subject_id);
    CREATE INDEX IF NOT EXISTS idx_mock_tests_type ON mock_tests(test_type);
    CREATE INDEX IF NOT EXISTS idx_mock_tests_diff ON mock_tests(difficulty);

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
      question_type TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      question_text_en TEXT NOT NULL,
      question_text_hi TEXT NOT NULL DEFAULT '',
      passage_text TEXT,
      image_url TEXT,
      options_json TEXT NOT NULL,
      correct_answer_json TEXT NOT NULL,
      explanation_en TEXT NOT NULL,
      explanation_hi TEXT NOT NULL DEFAULT '',
      marks REAL NOT NULL DEFAULT 2.0,
      negative_marks REAL NOT NULL DEFAULT 0.5,
      source_type TEXT NOT NULL DEFAULT 'original',
      source_reference TEXT NOT NULL DEFAULT 'Original Practice Bank',
      language TEXT NOT NULL DEFAULT 'bilingual',
      version INTEGER NOT NULL DEFAULT 1,
      content_hash TEXT UNIQUE NOT NULL,
      review_status TEXT NOT NULL DEFAULT 'approved',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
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
      status TEXT NOT NULL DEFAULT 'in_progress',
      started_at TEXT NOT NULL,
      submitted_at TEXT,
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      total_score REAL NOT NULL DEFAULT 0,
      max_score REAL NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      incorrect_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      accuracy_pct REAL NOT NULL DEFAULT 0,
      is_eligible_for_leaderboard INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS attempt_answers (
      id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      selected_answer_json TEXT,
      status TEXT NOT NULL DEFAULT 'not_visited',
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      is_correct INTEGER NOT NULL DEFAULT 0,
      marks_awarded REAL NOT NULL DEFAULT 0,
      UNIQUE (attempt_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, target_type, target_id)
    );

    CREATE TABLE IF NOT EXISTS badges (
      id TEXT PRIMARY KEY,
      name_en TEXT NOT NULL,
      description_en TEXT NOT NULL,
      icon TEXT NOT NULL,
      points_required INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_badges (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
      awarded_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, badge_id)
    );

    CREATE TABLE IF NOT EXISTS subscription_plans (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      billing_cycle TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      features_json TEXT NOT NULL,
      max_premium_tests INTEGER NOT NULL DEFAULT 0,
      ai_credits INTEGER NOT NULL DEFAULT 5,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_pct INTEGER NOT NULL,
      max_uses INTEGER NOT NULL DEFAULT 1000,
      used_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL,
      amount_inr INTEGER NOT NULL,
      coupon_code TEXT,
      status TEXT NOT NULL DEFAULT 'paid_test_mode',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title_en TEXT NOT NULL,
      body_en TEXT NOT NULL,
      tag TEXT NOT NULL DEFAULT 'Update',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS current_affairs (
      id TEXT PRIMARY KEY,
      title_en TEXT NOT NULL,
      summary_en TEXT NOT NULL,
      category TEXT NOT NULL,
      published_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_study_plans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_exam TEXT NOT NULL,
      weak_topics_json TEXT NOT NULL,
      plan_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedDatabase(db: DatabaseSync) {
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM categories").get() as { cnt: number };
  if (countRow && countRow.cnt > 0) {
    return;
  }

  db.exec("BEGIN;");
  try {
    // 1. Seed Users (demo student, admin, editor, teacher + leaderboard peers)
    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, language_pref, target_exam_id, points, streak_days, last_active_date, subscription_plan)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'), ?)
    `);
    insertUser.run("usr-student-1", "Aarav Sharma", "student@exambloom.in", hashPassword("Student@123"), "student", "en", "ex-ssc-cgl", 1480, 14, "premium");
    insertUser.run("usr-admin-1", "Dr. Kavita Rao", "admin@exambloom.in", hashPassword("Admin@123"), "admin", "en", "ex-upsc-prelims", 2200, 30, "premium");
    insertUser.run("usr-editor-1", "Rohan Verma", "editor@exambloom.in", hashPassword("Editor@123"), "editor", "en", "ex-ibps-po", 950, 9, "basic");
    insertUser.run("usr-teacher-1", "Meera Nair", "teacher@exambloom.in", hashPassword("Teacher@123"), "teacher", "hi", "ex-ctet", 1120, 12, "premium");
    insertUser.run("usr-peer-1", "Ananya Iyer", "ananya@demo.in", hashPassword("Peer@1234"), "student", "en", "ex-upsc-prelims", 2840, 27, "premium");
    insertUser.run("usr-peer-2", "Vikram Singh", "vikram@demo.in", hashPassword("Peer@1234"), "student", "hi", "ex-up-police-si", 2510, 21, "basic");
    insertUser.run("usr-peer-3", "Sneha Patel", "sneha@demo.in", hashPassword("Peer@1234"), "student", "en", "ex-jee-main", 2190, 18, "premium");
    insertUser.run("usr-peer-4", "Kabir Khan", "kabir@demo.in", hashPassword("Peer@1234"), "student", "en", "ex-tcs-nqt", 1920, 11, "free");

    // 2. Categories & Examinations
    const insertCat = db.prepare(`
      INSERT INTO categories (id, slug, group_name, name_en, name_hi, description, icon, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of SEED_CATEGORIES) {
      insertCat.run(c.id, c.slug, c.group_name, c.name_en, c.name_hi, c.description, c.icon, c.sort_order);
    }

    const insertExam = db.prepare(`
      INSERT INTO examinations (id, category_id, slug, name_en, name_hi, code, conducting_body, description, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const e of SEED_EXAMINATIONS) {
      insertExam.run(e.id, e.category_id, e.slug, e.name_en, e.name_hi, e.code, e.conducting_body, e.description, e.is_featured);
    }

    // 3. Subjects & Topics
    const insertSubject = db.prepare(`
      INSERT INTO subjects (id, slug, name_en, name_hi, description, icon) VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertTopic = db.prepare(`
      INSERT INTO topics (id, subject_id, slug, name_en, name_hi) VALUES (?, ?, ?, ?, ?)
    `);
    for (const s of SEED_SUBJECTS) {
      insertSubject.run(s.id, s.slug, s.name_en, s.name_hi, s.description, s.icon);
      for (const t of s.topics) {
        insertTopic.run(t.id, s.id, t.slug, t.name_en, t.name_hi);
      }
    }

    // 4. Seed Questions (with deduplication content_hash)
    const insertQuestion = db.prepare(`
      INSERT INTO questions (
        id, subject_id, topic_id, exam_id, question_type, difficulty,
        question_text_en, question_text_hi, passage_text, image_url,
        options_json, correct_answer_json, explanation_en, explanation_hi,
        marks, negative_marks, source_type, source_reference, language, version, content_hash, review_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const q of SEED_QUESTIONS) {
      const optionsJson = JSON.stringify(q.options);
      const correctJson = JSON.stringify(q.correct_answer);
      const hash = computeQuestionHash(q.question_text_en, optionsJson);
      insertQuestion.run(
        q.id,
        q.subject_id,
        q.topic_id,
        q.exam_id,
        q.question_type,
        q.difficulty,
        q.question_text_en,
        q.question_text_hi,
        q.passage_text ?? null,
        q.image_url ?? null,
        optionsJson,
        correctJson,
        q.explanation_en,
        q.explanation_hi,
        q.marks,
        q.negative_marks,
        "original",
        "ExamBloom Curated Practice Bank",
        "bilingual",
        1,
        hash,
        "approved"
      );
    }

    // Also add 2 AI-generated pending questions for Admin Review Queue demonstration
    const aiPending1Opts = JSON.stringify([
      { id: "a", text_en: "12.5%", text_hi: "12.5%" },
      { id: "b", text_en: "15%", text_hi: "15%" },
      { id: "c", text_en: "10%", text_hi: "10%" },
      { id: "d", text_en: "18%", text_hi: "18%" }
    ]);
    insertQuestion.run(
      "q-ai-pending-1",
      "sub-math",
      "top-percentage",
      "ex-ssc-cgl",
      "mcq_single",
      "medium",
      "A student scores 180 out of 240 in Mock 1 and 210 out of 240 in Mock 2. What is the percentage-point improvement in accuracy?",
      "एक छात्र मॉक 1 में 240 में से 180 और मॉक 2 में 240 में से 210 अंक प्राप्त करता है। सटीकता में कितने प्रतिशत अंक का सुधार हुआ?",
      null,
      null,
      aiPending1Opts,
      JSON.stringify("a"),
      "Mock 1 = 75%, Mock 2 = 87.5%. Improvement = 87.5% - 75% = 12.5 percentage points.",
      "मॉक 1 = 75%, मॉक 2 = 87.5%। सुधार = 12.5%।",
      2,
      0.5,
      "ai_pending",
      "AI Draft Generator (Pending Validation)",
      "bilingual",
      1,
      computeQuestionHash("A student scores 180 out of 240 in Mock 1 and 210 out of 240 in Mock 2", aiPending1Opts),
      "pending_review"
    );

    const aiPending2Opts = JSON.stringify([
      { id: "a", text_en: "OSI Layer 3 (Network)", text_hi: "OSI लेयर 3 (नेटवर्क)" },
      { id: "b", text_en: "OSI Layer 1 (Physical)", text_hi: "OSI लेयर 1 (फिजिकल)" },
      { id: "c", text_en: "OSI Layer 7 (Application)", text_hi: "OSI लेयर 7 (एप्लिकेशन)" },
      { id: "d", text_en: "OSI Layer 2 (Data Link)", text_hi: "OSI लेयर 2 (डेटा लिंक)" }
    ]);
    insertQuestion.run(
      "q-ai-pending-2",
      "sub-computer",
      "top-networking",
      "ex-networking",
      "mcq_single",
      "medium",
      "Which OSI layer is primarily responsible for logical IP addressing and packet routing across networks?",
      "कौन-सी OSI लेयर मुख्य रूप से लॉजिकल IP एड्रेसिंग और पैकेट रूटिंग के लिए उत्तरदायी है?",
      null,
      null,
      aiPending2Opts,
      JSON.stringify("a"),
      "The Network Layer (Layer 3) handles IP addressing and routing decisions.",
      "नेटवर्क लेयर (लेयर 3) IP एड्रेसिंग और रूटिंग संभालती है।",
      2,
      0.5,
      "ai_pending",
      "AI Draft Generator (Pending Validation)",
      "bilingual",
      1,
      computeQuestionHash("Which OSI layer is primarily responsible for logical IP addressing", aiPending2Opts),
      "pending_review"
    );

    // 5. Generate Scalable Catalog of 1,050+ Mock Tests across all Exams, Subjects & Topics
    const insertTest = db.prepare(`
      INSERT INTO mock_tests (
        id, exam_id, subject_id, topic_id, slug, title_en, title_hi, test_type,
        difficulty, duration_minutes, total_questions, total_marks, marks_per_question,
        negative_marks, is_premium, is_live, scheduled_start, scheduled_end,
        randomize_questions, randomize_options, instructions_en, instructions_hi, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', 'usr-admin-1')
    `);
    const insertSection = db.prepare(`
      INSERT INTO test_sections (id, test_id, name_en, name_hi, sort_order, time_limit_minutes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertTestQ = db.prepare(`
      INSERT OR IGNORE INTO test_questions (test_id, question_id, section_id, sort_order)
      VALUES (?, ?, ?, ?)
    `);

    const defaultInstructionsEn = "1. Each question carries configured positive marks and negative marking where specified.\n2. Use Save & Next to record your answer or Mark for Review to revisit later.\n3. The test auto-submits when the countdown timer reaches 00:00.";
    const defaultInstructionsHi = "1. प्रत्येक प्रश्न के लिए निर्धारित सकारात्मक और नकारात्मक अंक लागू हैं।\n2. उत्तर सहेजने के लिए Save & Next या बाद में देखने के लिए Mark for Review का उपयोग करें।\n3. समय समाप्त होने पर परीक्षा स्वतः सबमिट हो जाएगी।";

    // Featured Flagship Tests with multi-section structure and rich questions
    const flagshipSpecs: Array<{
      id: string;
      examId: string;
      slug: string;
      titleEn: string;
      titleHi: string;
      testType: TestType;
      difficulty: "easy" | "medium" | "hard" | "adaptive";
      duration: number;
      isLive: number;
      isPremium: number;
      questionIds: string[];
      sections: Array<{ id: string; nameEn: string; nameHi: string; qIds: string[]; timeLimit?: number | null }>;
    }> = [
      {
        id: "test-ssc-cgl-full-1",
        examId: "ex-ssc-cgl",
        slug: "ssc-cgl-tier-1-grand-mock-01",
        titleEn: "SSC CGL Tier-I Grand Mock Test #01",
        titleHi: "SSC CGL टियर-I ग्रैंड मॉक टेस्ट #01",
        testType: "grand_mock",
        difficulty: "medium",
        duration: 30,
        isLive: 1,
        isPremium: 0,
        questionIds: ["q-reas-1", "q-reas-2", "q-reas-3", "q-math-1", "q-math-2", "q-math-6", "q-eng-1", "q-eng-2", "q-gk-1", "q-gk-4"],
        sections: [
          { id: "sec-cgl-reas", nameEn: "General Intelligence & Reasoning", nameHi: "तर्कशक्ति", qIds: ["q-reas-1", "q-reas-2", "q-reas-3"], timeLimit: null },
          { id: "sec-cgl-math", nameEn: "Quantitative Aptitude", nameHi: "गणित", qIds: ["q-math-1", "q-math-2", "q-math-6"], timeLimit: null },
          { id: "sec-cgl-eng", nameEn: "English & General Awareness", nameHi: "अंग्रेजी एवं सामान्य ज्ञान", qIds: ["q-eng-1", "q-eng-2", "q-gk-1", "q-gk-4"], timeLimit: null }
        ]
      },
      {
        id: "test-ibps-po-live-1",
        examId: "ex-ibps-po",
        slug: "ibps-po-prelims-live-all-india-mock",
        titleEn: "IBPS PO Prelims All-India Live Test",
        titleHi: "IBPS PO प्रारंभिक अखिल भारतीय लाइव टेस्ट",
        testType: "live",
        difficulty: "hard",
        duration: 25,
        isLive: 1,
        isPremium: 0,
        questionIds: ["q-reas-4", "q-reas-6", "q-math-5", "q-math-7", "q-eng-3", "q-gk-4"],
        sections: [
          { id: "sec-ibps-reas", nameEn: "Reasoning Ability", nameHi: "तर्कशक्ति", qIds: ["q-reas-4", "q-reas-6"], timeLimit: 10 },
          { id: "sec-ibps-quant", nameEn: "Quantitative & DI", nameHi: "मात्रात्मक अभियोग्यता", qIds: ["q-math-5", "q-math-7"], timeLimit: 10 },
          { id: "sec-ibps-eng", nameEn: "English & Banking GA", nameHi: "अंग्रेजी एवं बैंकिंग", qIds: ["q-eng-3", "q-gk-4"], timeLimit: 5 }
        ]
      },
      {
        id: "test-upsi-hindi-1",
        examId: "ex-up-police-si",
        slug: "up-police-si-bilingual-practice-set-1",
        titleEn: "UP Police SI Bilingual Full Practice Set #01",
        titleHi: "यूपी पुलिस एसआई द्विभाषी प्रैक्टिस सेट #01",
        testType: "full_length",
        difficulty: "medium",
        duration: 20,
        isLive: 0,
        isPremium: 0,
        questionIds: ["q-hin-1", "q-hin-2", "q-hin-3", "q-reas-5", "q-math-4", "q-gk-1", "q-gk-3"],
        sections: [
          { id: "sec-upsi-hin", nameEn: "सामान्य हिंदी (General Hindi)", nameHi: "सामान्य हिंदी", qIds: ["q-hin-1", "q-hin-2", "q-hin-3"], timeLimit: null },
          { id: "sec-upsi-apt", nameEn: "Aptitude & GK", nameHi: "अभियोग्यता एवं सामान्य ज्ञान", qIds: ["q-reas-5", "q-math-4", "q-gk-1", "q-gk-3"], timeLimit: null }
        ]
      },
      {
        id: "test-upsc-gs-1",
        examId: "ex-upsc-prelims",
        slug: "upsc-cse-prelims-weekly-gs-mock",
        titleEn: "UPSC Prelims Weekly GS & Analytical Mock",
        titleHi: "यूपीएससी प्रारंभिक साप्ताहिक GS मॉक",
        testType: "weekly",
        difficulty: "hard",
        duration: 20,
        isLive: 1,
        isPremium: 1,
        questionIds: ["q-gk-1", "q-gk-2", "q-gk-3", "q-gk-4", "q-eng-3"],
        sections: [
          { id: "sec-upsc-gs", nameEn: "General Studies Paper-I", nameHi: "सामान्य अध्ययन पेपर-I", qIds: ["q-gk-1", "q-gk-2", "q-gk-3", "q-gk-4", "q-eng-3"], timeLimit: null }
        ]
      },
      {
        id: "test-jee-neet-1",
        examId: "ex-jee-main",
        slug: "jee-main-pcm-speed-challenge",
        titleEn: "JEE Main PCM & Numerical Value Challenge",
        titleHi: "JEE Main भौतिक एवं गणित न्यूमेरिकल चैलेंज",
        testType: "speed_test",
        difficulty: "hard",
        duration: 20,
        isLive: 0,
        isPremium: 0,
        questionIds: ["q-acad-1", "q-acad-3", "q-math-6", "q-comp-3"],
        sections: [
          { id: "sec-jee-pcm", nameEn: "Physics, Math & Numerical", nameHi: "भौतिकी एवं गणित", qIds: ["q-acad-1", "q-acad-3", "q-math-6", "q-comp-3"], timeLimit: null }
        ]
      },
      {
        id: "test-tcs-nqt-1",
        examId: "ex-tcs-nqt",
        slug: "tcs-nqt-cognitive-coding-practice",
        titleEn: "TCS NQT Cognitive & Pseudocode Mock #01",
        titleHi: "TCS NQT संज्ञानात्मक एवं कोडिंग मॉक #01",
        testType: "full_length",
        difficulty: "medium",
        duration: 20,
        isLive: 0,
        isPremium: 0,
        questionIds: ["q-plac-1", "q-plac-2", "q-comp-1", "q-comp-3", "q-math-1", "q-reas-2"],
        sections: [
          { id: "sec-nqt-tech", nameEn: "Programming Logic & Networking", nameHi: "प्रोग्रामिंग लॉजिक", qIds: ["q-plac-1", "q-plac-2", "q-comp-1", "q-comp-3"], timeLimit: null },
          { id: "sec-nqt-apt", nameEn: "Numerical & Logical", nameHi: "गणित एवं तर्क", qIds: ["q-math-1", "q-reas-2"], timeLimit: null }
        ]
      },
      {
        id: "test-daily-ca-1",
        examId: "ex-ssc-cgl",
        slug: "daily-current-affairs-speed-quiz",
        titleEn: "Daily Current Affairs & GS Rapid Quiz",
        titleHi: "दैनिक समसामयिकी एवं सामान्य ज्ञान क्विज़",
        testType: "daily_quiz",
        difficulty: "easy",
        duration: 10,
        isLive: 0,
        isPremium: 0,
        questionIds: ["q-gk-4", "q-gk-3", "q-gk-1", "q-comp-1"],
        sections: [
          { id: "sec-ca-main", nameEn: "Daily Current Affairs", nameHi: "दैनिक समसामयिकी", qIds: ["q-gk-4", "q-gk-3", "q-gk-1", "q-comp-1"], timeLimit: null }
        ]
      }
    ];

    for (const f of flagshipSpecs) {
      const totalQ = f.questionIds.length;
      const totalMarks = totalQ * 2;
      insertTest.run(
        f.id,
        f.examId,
        null,
        null,
        f.slug,
        f.titleEn,
        f.titleHi,
        f.testType,
        f.difficulty,
        f.duration,
        totalQ,
        totalMarks,
        2,
        0.5,
        f.isPremium,
        f.isLive,
        f.isLive ? "2026-12-13T10:00:00Z" : null,
        f.isLive ? "2026-12-20T23:59:00Z" : null,
        0,
        0,
        defaultInstructionsEn,
        defaultInstructionsHi
      );
      f.sections.forEach((sec, sIdx) => {
        insertSection.run(sec.id, f.id, sec.nameEn, sec.nameHi, sIdx + 1, sec.timeLimit ?? null);
        sec.qIds.forEach((qId, qIdx) => {
          insertTestQ.run(f.id, qId, sec.id, qIdx + 1);
        });
      });
    }

    // Generate 1,050+ scalable dynamic tests across all 67 exams + all subjects/topics
    const testTypesCycle: TestType[] = [
      "full_length",
      "topic_wise",
      "chapter_wise",
      "daily_quiz",
      "pyq_practice",
      "weekly",
      "grand_mock",
      "speed_test",
      "current_affairs"
    ];
    const diffsCycle: Array<"easy" | "medium" | "hard"> = ["easy", "medium", "hard"];
    const allQIds = SEED_QUESTIONS.map((q) => q.id);

    let generatedCount = 0;
    // 14 series per exam across 67 exams = 938 exam mock tests
    for (let eIdx = 0; eIdx < SEED_EXAMINATIONS.length; eIdx++) {
      const exam = SEED_EXAMINATIONS[eIdx];
      for (let series = 1; series <= 14; series++) {
        const tType = testTypesCycle[(eIdx + series) % testTypesCycle.length];
        const diff = diffsCycle[(eIdx + series) % diffsCycle.length];
        const isPremium = series % 4 === 0 ? 1 : 0;
        const isLive = series === 14 && eIdx % 5 === 0 ? 1 : 0;
        const subj = SEED_SUBJECTS[(eIdx + series) % SEED_SUBJECTS.length];
        const topic = subj.topics[series % subj.topics.length];
        const testId = `test-gen-${exam.slug}-${series}`;
        const slug = `${exam.slug}-${tType.replace("_", "-")}-set-${series}`;
        const label =
          tType === "full_length"
            ? "Full-Length Mock"
            : tType === "topic_wise"
            ? `Topic Practice: ${topic.name_en}`
            : tType === "chapter_wise"
            ? `Chapter Test: ${topic.name_en}`
            : tType === "pyq_practice"
            ? "Memory & Pattern Paper"
            : tType === "speed_test"
            ? "Speed Booster Drill"
            : tType === "weekly"
            ? "Weekly All-India Test"
            : tType === "grand_mock"
            ? "Grand Marathon Mock"
            : tType === "current_affairs"
            ? "Current Affairs Capsule"
            : "Daily Practice Quiz";
        const qSliceCount = 6;
        const duration = tType === "speed_test" || tType === "daily_quiz" ? 10 : tType === "full_length" || tType === "grand_mock" ? 30 : 15;

        insertTest.run(
          testId,
          exam.id,
          subj.id,
          topic.id,
          slug,
          `${exam.name_en} ${label} #${series}`,
          `${exam.name_hi} ${label} #${series}`,
          tType,
          diff,
          duration,
          qSliceCount,
          qSliceCount * 2,
          2,
          0.5,
          isPremium,
          isLive,
          isLive ? "2026-12-14T09:00:00Z" : null,
          isLive ? "2026-12-21T23:59:00Z" : null,
          series % 2,
          0,
          defaultInstructionsEn,
          defaultInstructionsHi
        );

        const secId = `sec-gen-${testId}`;
        insertSection.run(secId, testId, subj.name_en, subj.name_hi, 1, null);

        // Attach matching subject questions + diverse core questions
        const subjectQs = SEED_QUESTIONS.filter((q) => q.subject_id === subj.id).map((q) => q.id);
        const picked: string[] = [...subjectQs];
        let cursor = (eIdx + series) % allQIds.length;
        while (picked.length < qSliceCount) {
          const candidate = allQIds[cursor % allQIds.length];
          if (!picked.includes(candidate)) picked.push(candidate);
          cursor++;
        }
        picked.slice(0, qSliceCount).forEach((qId, idx) => {
          insertTestQ.run(testId, qId, secId, idx + 1);
        });
        generatedCount++;
      }
    }

    // Plus dedicated Topic-Wise tests for every single Subject & Topic (3 sets per topic = ~135 more tests -> total > 1,080 tests!)
    for (const subj of SEED_SUBJECTS) {
      for (const topic of subj.topics) {
        for (let setNo = 1; setNo <= 3; setNo++) {
          const testId = `test-top-${topic.slug}-${setNo}`;
          const diff = diffsCycle[(setNo - 1) % 3];
          insertTest.run(
            testId,
            null,
            subj.id,
            topic.id,
            `topic-${subj.slug}-${topic.slug}-set-${setNo}`,
            `${subj.name_en}: ${topic.name_en} Practice #${setNo}`,
            `${subj.name_hi}: ${topic.name_hi} अभ्यास #${setNo}`,
            "topic_wise",
            diff,
            12,
            5,
            10,
            2,
            0.5,
            setNo === 3 ? 1 : 0,
            0,
            null,
            null,
            0,
            0,
            defaultInstructionsEn,
            defaultInstructionsHi
          );
          const secId = `sec-top-${testId}`;
          insertSection.run(secId, testId, topic.name_en, topic.name_hi, 1, null);
          const topicQs = SEED_QUESTIONS.filter((q) => q.topic_id === topic.id || q.subject_id === subj.id).map((q) => q.id);
          const picked = [...new Set(topicQs)];
          let cursor = setNo;
          while (picked.length < 5) {
            const candidate = allQIds[cursor % allQIds.length];
            if (!picked.includes(candidate)) picked.push(candidate);
            cursor++;
          }
          picked.slice(0, 5).forEach((qId, idx) => {
            insertTestQ.run(testId, qId, secId, idx + 1);
          });
          generatedCount++;
        }
      }
    }

    // 6. Seed Sample Attempts & Answers so Student Dashboard, Analytics & Leaderboard have real initial data
    const insertAttempt = db.prepare(`
      INSERT INTO attempts (id, user_id, test_id, status, started_at, submitted_at, time_taken_seconds, total_score, max_score, correct_count, incorrect_count, unattempted_count, accuracy_pct, is_eligible_for_leaderboard)
      VALUES (?, ?, ?, 'submitted', datetime('now', ?), datetime('now', ?), ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertAttempt.run("att-seed-1", "usr-student-1", "test-ssc-cgl-full-1", "-2 days", "-2 days", 840, 15.0, 20, 8, 2, 0, 80.0);
    insertAttempt.run("att-seed-2", "usr-student-1", "test-upsi-hindi-1", "-1 days", "-1 days", 610, 11.5, 14, 6, 1, 0, 85.7);
    insertAttempt.run("att-seed-3", "usr-student-1", "test-tcs-nqt-1", "-4 hours", "-4 hours", 540, 9.5, 12, 5, 1, 0, 83.3);
    insertAttempt.run("att-seed-peer-1", "usr-peer-1", "test-ssc-cgl-full-1", "-1 days", "-1 days", 780, 17.5, 20, 9, 1, 0, 90.0);
    insertAttempt.run("att-seed-peer-2", "usr-peer-2", "test-ssc-cgl-full-1", "-1 days", "-1 days", 910, 16.0, 20, 8, 0, 2, 100.0);
    insertAttempt.run("att-seed-peer-3", "usr-peer-3", "test-ssc-cgl-full-1", "-6 hours", "-6 hours", 805, 14.5, 20, 8, 3, 0, 72.7);
    insertAttempt.run("att-seed-peer-4", "usr-peer-4", "test-tcs-nqt-1", "-3 hours", "-3 hours", 510, 11.5, 12, 6, 0, 0, 100.0);

    const insertAttemptAns = db.prepare(`
      INSERT INTO attempt_answers (id, attempt_id, question_id, selected_answer_json, status, time_spent_seconds, is_correct, marks_awarded)
      VALUES (?, ?, ?, ?, 'answered', ?, ?, ?)
    `);
    // Populate att-seed-1 question-level analytics so Weak Area Analysis & Results page work immediately!
    const seed1Breakdown: Array<[string, unknown, number, number]> = [
      ["q-reas-1", "a", 1, 2],
      ["q-reas-2", 224, 1, 2],
      ["q-reas-3", "b", 1, 2],
      ["q-math-1", "b", 1, 2],
      ["q-math-2", "a", 0, -0.5],
      ["q-math-6", "b", 1, 2],
      ["q-eng-1", "b", 1, 2],
      ["q-eng-2", "a", 0, -0.5],
      ["q-gk-1", ["a", "b", "d"], 1, 2],
      ["q-gk-4", "b", 1, 2]
    ];
    seed1Breakdown.forEach(([qId, ans, ok, marks], idx) => {
      insertAttemptAns.run(`aa-seed1-${idx}`, "att-seed-1", qId, JSON.stringify(ans), 65 + idx * 5, ok, marks);
    });

    // 7. Seed Badges, Plans, Coupons, Announcements, Current Affairs
    const insertBadge = db.prepare(`INSERT INTO badges (id, name_en, description_en, icon, points_required) VALUES (?, ?, ?, ?, ?)`);
    insertBadge.run("bdg-streak-7", "7-Day Focus Streak", "Practiced consistently for 7 days in a row", "flame", 200);
    insertBadge.run("bdg-accuracy-80", "Precision Marksman", "Scored 80%+ accuracy in a full mock test", "target", 500);
    insertBadge.run("bdg-multi-exam", "All-Rounder Scholar", "Attempted tests across 3+ distinct categories", "award", 1000);

    db.prepare(`INSERT INTO user_badges (user_id, badge_id) VALUES (?, ?)`).run("usr-student-1", "bdg-streak-7");
    db.prepare(`INSERT INTO user_badges (user_id, badge_id) VALUES (?, ?)`).run("usr-student-1", "bdg-accuracy-80");

    const insertPlan = db.prepare(`
      INSERT INTO subscription_plans (id, slug, name_en, billing_cycle, price_inr, features_json, max_premium_tests, ai_credits)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertPlan.run("plan-free", "free", "Free Starter", "forever", 0, JSON.stringify(["All Free Mock Tests", "Daily Current Affairs Quiz", "Basic Score Summary", "5 AI Explanations/mo"]), 0, 5);
    insertPlan.run("plan-basic-m", "basic-monthly", "Basic Pass", "monthly", 299, JSON.stringify(["500+ Exam & Topic Mocks", "Detailed Solutions & Analytics", "Weak Area Breakdown", "25 AI Study Sessions/mo"]), 500, 25);
    insertPlan.run("plan-prem-q", "premium-quarterly", "Premium Pass", "quarterly", 699, JSON.stringify(["All 1,050+ Mock Tests Unlocked", "All-India Live Tests & Ranks", "Unlimited AI Mock Generator", "Personalized Study Plans & Certificates"]), 9999, 999);
    insertPlan.run("plan-prem-y", "premium-annual", "Annual All-Access", "annual", 1499, JSON.stringify(["Everything in Premium for 12 Months", "All Govt, Academic, Placement & Language Series", "Priority Live Test Analytics", "Downloadable Certificates"]), 9999, 9999);
    insertPlan.run("plan-exam-ssc", "exam-specific-ssc", "SSC & Police Pack", "quarterly", 399, JSON.stringify(["Complete SSC CGL/CHSL/MTS/GD + Police Series", "Bilingual EN/HI Support", "Speed Booster Drills"]), 300, 50);

    const insertCoupon = db.prepare(`INSERT INTO coupons (code, discount_pct, max_uses) VALUES (?, ?, ?)`);
    insertCoupon.run("BLOOM20", 20, 500);
    insertCoupon.run("ASPIRANT50", 50, 200);

    const insertAnn = db.prepare(`INSERT INTO announcements (id, title_en, body_en, tag) VALUES (?, ?, ?, ?)`);
    insertAnn.run("ann-1", "All-India IBPS PO & SSC CGL Live Tests Open", "Attempt live full-length mocks this week to earn official percentile and All-India rank.", "Live Exam");
    insertAnn.run("ann-2", "Bilingual Hindi (हिन्दी) Practice Engine Live", "Switch between English and Hindi seamlessly inside the CBT exam interface.", "Feature");

    const insertCA = db.prepare(`INSERT INTO current_affairs (id, title_en, summary_en, category, published_date) VALUES (?, ?, ?, ?, ?)`);
    insertCA.run("ca-1", "RBI Monetary Policy Review & Inflation Targeting", "Understanding repo rate mechanics, MPC voting structure, and liquidity management tools for Banking & UPSC.", "Economy", "2026-12-12");
    insertCA.run("ca-2", "Constitutional Provisions on Fundamental Rights (Art. 14–32)", "Key judicial interpretations and 44th Amendment changes frequently tested in SSC, State PSC, and UPSC Prelims.", "Polity", "2026-12-11");
    insertCA.run("ca-3", "Zero-Day & Slow-Probe Intrusion Correlation in Cyber Security", "Why temporal sequence analysis complements static firewall and signature IDS rules in modern network defense.", "Science & Tech", "2026-12-10");

    db.exec("COMMIT;");
    console.log(`[ExamBloom] Seeded ${SEED_CATEGORIES.length} categories, ${SEED_EXAMINATIONS.length} exams, ${generatedCount + flagshipSpecs.length} mock tests.`);
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}
