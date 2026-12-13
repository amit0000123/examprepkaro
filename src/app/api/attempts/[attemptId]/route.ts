import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { AnswerStatus } from "@/lib/types";

const ALLOWED_STATUSES: AnswerStatus[] = [
  "not_visited",
  "not_answered",
  "answered",
  "marked_review",
  "answered_marked"
];

export async function GET(
  _req: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const db = getDb();

  const attempt = db
    .prepare(`SELECT * FROM attempts WHERE id = ? AND user_id = ?`)
    .get(attemptId, user.id) as Record<string, unknown> | undefined;

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  const test = db
    .prepare(`SELECT * FROM mock_tests WHERE id = ?`)
    .get(String(attempt.test_id)) as Record<string, unknown>;

  const sections = db
    .prepare(`SELECT * FROM test_sections WHERE test_id = ? ORDER BY sort_order ASC`)
    .all(String(attempt.test_id));

  const questions = db
    .prepare(
      `
      SELECT q.id, q.subject_id, q.topic_id, q.question_type, q.difficulty,
             q.question_text_en, q.question_text_hi, q.passage_text, q.image_url,
             q.options_json, q.marks, q.negative_marks, q.source_type, q.source_reference,
             tq.section_id, tq.sort_order,
             aa.selected_answer_json, aa.status as answer_status, aa.time_spent_seconds,
             s.name_en as subject_name_en, t.name_en as topic_name_en,
             CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END as is_bookmarked
      FROM attempt_answers aa
      JOIN questions q ON q.id = aa.question_id
      LEFT JOIN test_questions tq ON tq.test_id = ? AND tq.question_id = q.id
      LEFT JOIN subjects s ON s.id = q.subject_id
      LEFT JOIN topics t ON t.id = q.topic_id
      LEFT JOIN bookmarks b ON b.user_id = ? AND b.target_type = 'question' AND b.target_id = q.id
      WHERE aa.attempt_id = ?
      ORDER BY tq.sort_order ASC
    `
    )
    .all(String(attempt.test_id), user.id, attemptId);

  return NextResponse.json({ attempt, test, sections, questions });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const body = (await req.json()) as {
    questionId?: string;
    selectedAnswer?: unknown;
    status?: AnswerStatus;
    timeSpentDelta?: number;
  };

  const db = getDb();
  const attempt = db
    .prepare(`SELECT id, status FROM attempts WHERE id = ? AND user_id = ?`)
    .get(attemptId, user.id) as { id: string; status: string } | undefined;

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }
  if (attempt.status !== "in_progress") {
    return NextResponse.json({ error: "Attempt has already been submitted." }, { status: 409 });
  }

  const questionId = String(body.questionId || "");
  if (!questionId) {
    return NextResponse.json({ error: "questionId is required" }, { status: 400 });
  }

  const nextStatus: AnswerStatus =
    body.status && ALLOWED_STATUSES.includes(body.status) ? body.status : "not_answered";
  const serializedAnswer =
    body.selectedAnswer === null || body.selectedAnswer === undefined
      ? null
      : JSON.stringify(body.selectedAnswer);
  const delta = Math.max(0, Math.min(600, Math.round(Number(body.timeSpentDelta || 0))));

  db.prepare(
    `
    UPDATE attempt_answers
    SET selected_answer_json = ?,
        status = ?,
        time_spent_seconds = time_spent_seconds + ?
    WHERE attempt_id = ? AND question_id = ?
  `
  ).run(serializedAnswer, nextStatus, delta, attemptId, questionId);

  return NextResponse.json({ ok: true, status: nextStatus });
}
