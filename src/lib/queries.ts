import { getDb, toPlain } from "./db";
import type {
  CategoryRecord,
  ExaminationRecord,
  MockTestRecord,
  SubjectRecord,
  TopicRecord
} from "./types";

export function getPlatformStats() {
  const db = getDb();
  const tests = (db.prepare(`SELECT COUNT(*) as c FROM mock_tests WHERE status = 'published'`).get() as { c: number }).c;
  const exams = (db.prepare(`SELECT COUNT(*) as c FROM examinations`).get() as { c: number }).c;
  const categories = (db.prepare(`SELECT COUNT(*) as c FROM categories`).get() as { c: number }).c;
  const subjects = (db.prepare(`SELECT COUNT(*) as c FROM subjects`).get() as { c: number }).c;
  const questions = (db.prepare(`SELECT COUNT(*) as c FROM questions WHERE review_status = 'approved'`).get() as { c: number }).c;
  return { tests, exams, categories, subjects, questions };
}

export function listCategoriesWithExams() {
  const db = getDb();
  const categories = db
    .prepare(
      `
      SELECT c.*,
        (SELECT COUNT(*) FROM examinations e WHERE e.category_id = c.id) as exam_count,
        (SELECT COUNT(*) FROM mock_tests m JOIN examinations e2 ON e2.id = m.exam_id WHERE e2.category_id = c.id AND m.status = 'published') as test_count
      FROM categories c
      ORDER BY c.sort_order ASC
    `
    )
    .all() as unknown as CategoryRecord[];

  const exams = db
    .prepare(
      `
      SELECT e.*,
        c.name_en as category_name_en,
        c.slug as category_slug,
        (SELECT COUNT(*) FROM mock_tests m WHERE m.exam_id = e.id AND m.status = 'published') as test_count
      FROM examinations e
      JOIN categories c ON c.id = e.category_id
      ORDER BY e.is_featured DESC, e.name_en ASC
    `
    )
    .all() as unknown as ExaminationRecord[];

  return toPlain({ categories, exams });
}

export function listSubjectsWithTopics() {
  const db = getDb();
  const subjects = db
    .prepare(
      `
      SELECT s.*,
        (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id) as topic_count,
        (SELECT COUNT(*) FROM mock_tests m WHERE m.subject_id = s.id AND m.status = 'published') as test_count
      FROM subjects s
      ORDER BY s.name_en ASC
    `
    )
    .all() as unknown as SubjectRecord[];

  const topics = db
    .prepare(`SELECT * FROM topics ORDER BY name_en ASC`)
    .all() as unknown as TopicRecord[];

  return toPlain({ subjects, topics });
}

export interface TestFilterParams {
  q?: string;
  category?: string;
  exam?: string;
  subject?: string;
  topic?: string;
  testType?: string;
  difficulty?: string;
  access?: "all" | "free" | "premium";
  duration?: "all" | "short" | "medium" | "long";
  sort?: "featured" | "recent" | "duration_asc";
  page?: number;
  limit?: number;
}

export function queryMockTests(params: TestFilterParams) {
  const db = getDb();
  const where: string[] = [`m.status = 'published'`];
  const values: Array<string | number> = [];

  if (params.q && params.q.trim()) {
    const like = `%${params.q.trim()}%`;
    where.push(`(m.title_en LIKE ? OR m.title_hi LIKE ? OR e.name_en LIKE ? OR s.name_en LIKE ? OR t.name_en LIKE ?)`);
    values.push(like, like, like, like, like);
  }
  if (params.category) {
    where.push(`c.slug = ?`);
    values.push(params.category);
  }
  if (params.exam) {
    where.push(`(e.slug = ? OR e.id = ?)`);
    values.push(params.exam, params.exam);
  }
  if (params.subject) {
    where.push(`(s.slug = ? OR s.id = ?)`);
    values.push(params.subject, params.subject);
  }
  if (params.topic) {
    where.push(`(t.slug = ? OR t.id = ?)`);
    values.push(params.topic, params.topic);
  }
  if (params.testType && params.testType !== "all") {
    where.push(`m.test_type = ?`);
    values.push(params.testType);
  }
  if (params.difficulty && params.difficulty !== "all") {
    where.push(`m.difficulty = ?`);
    values.push(params.difficulty);
  }
  if (params.access === "free") {
    where.push(`m.is_premium = 0`);
  } else if (params.access === "premium") {
    where.push(`m.is_premium = 1`);
  }
  if (params.duration === "short") {
    where.push(`m.duration_minutes <= 15`);
  } else if (params.duration === "medium") {
    where.push(`m.duration_minutes > 15 AND m.duration_minutes <= 30`);
  } else if (params.duration === "long") {
    where.push(`m.duration_minutes > 30`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(48, Math.max(6, params.limit || 18));
  const offset = (page - 1) * limit;

  const orderBy =
    params.sort === "recent"
      ? `ORDER BY m.created_at DESC`
      : params.sort === "duration_asc"
      ? `ORDER BY m.duration_minutes ASC, m.title_en ASC`
      : `ORDER BY m.is_live DESC, (m.id LIKE 'test-gen-%') ASC, m.created_at DESC`;

  const baseFrom = `
    FROM mock_tests m
    LEFT JOIN examinations e ON e.id = m.exam_id
    LEFT JOIN categories c ON c.id = e.category_id
    LEFT JOIN subjects s ON s.id = m.subject_id
    LEFT JOIN topics t ON t.id = m.topic_id
  `;

  const total = (
    db.prepare(`SELECT COUNT(*) as cnt ${baseFrom} ${whereSql}`).get(...values) as { cnt: number }
  ).cnt;

  const items = db
    .prepare(
      `
      SELECT m.*,
        e.name_en as exam_name_en, e.slug as exam_slug,
        s.name_en as subject_name_en,
        t.name_en as topic_name_en
      ${baseFrom}
      ${whereSql}
      ${orderBy}
      LIMIT ? OFFSET ?
    `
    )
    .all(...values, limit, offset) as unknown as MockTestRecord[];

  return toPlain({
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit))
  });
}

export function getExamBySlug(slug: string) {
  const db = getDb();
  return toPlain(
    db
      .prepare(
        `
      SELECT e.*, c.name_en as category_name_en, c.slug as category_slug, c.group_name
      FROM examinations e
      JOIN categories c ON c.id = e.category_id
      WHERE e.slug = ?
    `
      )
      .get(slug) as (ExaminationRecord & { group_name: string }) | undefined
  );
}

export function getTestDetails(idOrSlug: string) {
  const db = getDb();
  const test = db
    .prepare(
      `
      SELECT m.*, e.name_en as exam_name_en, e.slug as exam_slug,
             s.name_en as subject_name_en, t.name_en as topic_name_en
      FROM mock_tests m
      LEFT JOIN examinations e ON e.id = m.exam_id
      LEFT JOIN subjects s ON s.id = m.subject_id
      LEFT JOIN topics t ON t.id = m.topic_id
      WHERE m.id = ? OR m.slug = ?
    `
    )
    .get(idOrSlug, idOrSlug) as MockTestRecord | undefined;

  if (!test) return null;

  const sections = db
    .prepare(`SELECT * FROM test_sections WHERE test_id = ? ORDER BY sort_order ASC`)
    .all(test.id) as Array<{
    id: string;
    test_id: string;
    name_en: string;
    name_hi: string;
    sort_order: number;
    time_limit_minutes: number | null;
  }>;

  const questionsCount = (
    db.prepare(`SELECT COUNT(*) as cnt FROM test_questions WHERE test_id = ?`).get(test.id) as {
      cnt: number;
    }
  ).cnt;

  return toPlain({ test, sections, questionsCount });
}
