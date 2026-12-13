import React from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import { CbtExamEngine } from "@/components/CbtExamEngine";
import type { Language } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TestAttemptPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attemptId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const { id } = await params;
  const { attemptId } = await searchParams;
  if (!attemptId) redirect(`/tests/${id}`);

  const db = getDb();
  const attempt = db
    .prepare(`SELECT * FROM attempts WHERE id = ? AND user_id = ?`)
    .get(attemptId, user.id) as { id: string; test_id: string; status: string } | undefined;

  if (!attempt) redirect(`/tests/${id}`);
  if (attempt.status !== "in_progress") redirect(`/results/${attempt.id}`);

  const test = db
    .prepare(`SELECT id, title_en, title_hi, duration_minutes, marks_per_question, negative_marks FROM mock_tests WHERE id = ?`)
    .get(attempt.test_id) as {
    id: string;
    title_en: string;
    title_hi: string;
    duration_minutes: number;
    marks_per_question: number;
    negative_marks: number;
  };

  const sections = db
    .prepare(`SELECT id, name_en, name_hi, time_limit_minutes FROM test_sections WHERE test_id = ? ORDER BY sort_order ASC`)
    .all(test.id) as Array<{
    id: string;
    name_en: string;
    name_hi: string;
    time_limit_minutes: number | null;
  }>;

  const questions = db
    .prepare(
      `
      SELECT q.id, q.question_type, q.difficulty, q.question_text_en, q.question_text_hi,
             q.passage_text, q.image_url, q.options_json, q.marks, q.negative_marks,
             q.source_type, q.source_reference, tq.section_id, tq.sort_order,
             aa.selected_answer_json, aa.status as answer_status,
             COALESCE(s.name_en, 'General') as subject_name_en,
             COALESCE(t.name_en, 'Practice') as topic_name_en,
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
    .all(test.id, user.id, attempt.id) as unknown as Parameters<typeof CbtExamEngine>[0]["initialQuestions"];

  const cookieStore = await cookies();
  const initialLang: Language =
    cookieStore.get("exambloom_lang")?.value === "hi" || user.languagePref === "hi" ? "hi" : "en";

  return (
    <CbtExamEngine
      attemptId={attempt.id}
      test={toPlain(test)}
      sections={toPlain(sections)}
      initialQuestions={toPlain(questions)}
      initialLang={initialLang}
    />
  );
}
