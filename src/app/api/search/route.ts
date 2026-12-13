import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) {
    return NextResponse.json({ exams: [], subjects: [], topics: [], tests: [] });
  }

  const db = getDb();
  const like = `%${q}%`;

  const exams = db
    .prepare(
      `SELECT id, slug, name_en, name_hi, code FROM examinations WHERE name_en LIKE ? OR name_hi LIKE ? OR code LIKE ? LIMIT 6`
    )
    .all(like, like, like);

  const subjects = db
    .prepare(
      `SELECT id, slug, name_en, name_hi FROM subjects WHERE name_en LIKE ? OR name_hi LIKE ? LIMIT 5`
    )
    .all(like, like);

  const topics = db
    .prepare(
      `SELECT t.id, t.slug, t.name_en, t.name_hi, s.slug as subject_slug, s.name_en as subject_name
       FROM topics t JOIN subjects s ON s.id = t.subject_id
       WHERE t.name_en LIKE ? OR t.name_hi LIKE ? LIMIT 6`
    )
    .all(like, like);

  const tests = db
    .prepare(
      `SELECT id, slug, title_en, title_hi, test_type, duration_minutes, is_premium
       FROM mock_tests
       WHERE status = 'published' AND (title_en LIKE ? OR title_hi LIKE ?)
       LIMIT 6`
    )
    .all(like, like);

  return NextResponse.json({ exams, subjects, topics, tests });
}
