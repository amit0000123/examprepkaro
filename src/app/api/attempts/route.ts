import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to attempt mock tests." }, { status: 401 });
    }

    const body = (await req.json()) as { testId?: string; forceNew?: boolean };
    const testId = String(body.testId || "").trim();
    if (!testId) {
      return NextResponse.json({ error: "testId is required." }, { status: 400 });
    }

    const db = getDb();
    const test = db
      .prepare(`SELECT * FROM mock_tests WHERE id = ? OR slug = ?`)
      .get(testId, testId) as Record<string, unknown> | undefined;

    if (!test) {
      return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
    }

    if (Number(test.is_premium) === 1 && user.subscriptionPlan === "free" && user.role === "student") {
      return NextResponse.json(
        { error: "This mock test requires a Basic or Premium subscription pass.", code: "PREMIUM_REQUIRED" },
        { status: 403 }
      );
    }

    // Resume existing in-progress attempt unless forceNew is set
    if (!body.forceNew) {
      const existing = db
        .prepare(
          `SELECT id FROM attempts WHERE user_id = ? AND test_id = ? AND status = 'in_progress' ORDER BY started_at DESC LIMIT 1`
        )
        .get(user.id, String(test.id)) as { id: string } | undefined;

      if (existing) {
        return NextResponse.json({ attemptId: existing.id, resumed: true });
      }
    }

    const attemptId = `att-${crypto.randomUUID()}`;
    const testQuestions = db
      .prepare(
        `
        SELECT q.id, q.marks, tq.section_id, tq.sort_order
        FROM test_questions tq
        JOIN questions q ON q.id = tq.question_id
        WHERE tq.test_id = ?
        ORDER BY tq.sort_order ASC
      `
      )
      .all(String(test.id)) as Array<{ id: string; marks: number; section_id: string | null; sort_order: number }>;

    const orderedQuestions =
      Number(test.randomize_questions) === 1 ? shuffleArray(testQuestions) : testQuestions;

    const maxScore = orderedQuestions.reduce(
      (sum, q) => sum + (Number(q.marks) || Number(test.marks_per_question) || 2),
      0
    );

    db.exec("BEGIN;");
    try {
      db.prepare(
        `INSERT INTO attempts (id, user_id, test_id, status, started_at, max_score)
         VALUES (?, ?, ?, 'in_progress', datetime('now'), ?)`
      ).run(attemptId, user.id, String(test.id), maxScore);

      const insertAns = db.prepare(
        `INSERT INTO attempt_answers (id, attempt_id, question_id, status) VALUES (?, ?, ?, 'not_visited')`
      );
      for (const q of orderedQuestions) {
        insertAns.run(`aa-${crypto.randomUUID()}`, attemptId, q.id);
      }
      db.exec("COMMIT;");
    } catch (e) {
      db.exec("ROLLBACK;");
      throw e;
    }

    return NextResponse.json({ attemptId, resumed: false }, { status: 201 });
  } catch (err) {
    console.error("Start attempt error:", err);
    return NextResponse.json({ error: "Failed to start mock test." }, { status: 500 });
  }
}
