import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { evaluateAnswer } from "@/lib/scoring";
import type { QuestionType } from "@/lib/types";

export async function POST(
  req: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { attemptId } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      autoSubmit?: boolean;
      timeTakenSeconds?: number;
    };

    const db = getDb();
    const attempt = db
      .prepare(`SELECT * FROM attempts WHERE id = ? AND user_id = ?`)
      .get(attemptId, user.id) as Record<string, unknown> | undefined;

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.status !== "in_progress") {
      return NextResponse.json({ attemptId, alreadySubmitted: true });
    }

    const test = db
      .prepare(`SELECT marks_per_question, negative_marks, duration_minutes FROM mock_tests WHERE id = ?`)
      .get(String(attempt.test_id)) as {
      marks_per_question: number;
      negative_marks: number;
      duration_minutes: number;
    };

    const rows = db
      .prepare(
        `
        SELECT aa.id as answer_id, aa.selected_answer_json, aa.status,
               q.id as question_id, q.question_type, q.correct_answer_json, q.marks, q.negative_marks
        FROM attempt_answers aa
        JOIN questions q ON q.id = aa.question_id
        WHERE aa.attempt_id = ?
      `
      )
      .all(attemptId) as Array<{
      answer_id: string;
      selected_answer_json: string | null;
      status: string;
      question_id: string;
      question_type: QuestionType;
      correct_answer_json: string;
      marks: number;
      negative_marks: number;
    }>;

    let totalScore = 0;
    let maxScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    db.exec("BEGIN;");
    try {
      const updateAnswer = db.prepare(
        `UPDATE attempt_answers SET is_correct = ?, marks_awarded = ? WHERE id = ?`
      );

      for (const r of rows) {
        const posMarks = Number(r.marks ?? test.marks_per_question ?? 2);
        const negMarks = Number(r.negative_marks ?? test.negative_marks ?? 0.5);
        maxScore += posMarks;

        const correctParsed = JSON.parse(r.correct_answer_json);
        const selectedParsed = r.selected_answer_json ? JSON.parse(r.selected_answer_json) : null;
        const { isAttempted, isCorrect } = evaluateAnswer(r.question_type, correctParsed, selectedParsed);

        let awarded = 0;
        if (!isAttempted) {
          unattemptedCount++;
        } else if (isCorrect) {
          correctCount++;
          awarded = posMarks;
        } else {
          incorrectCount++;
          awarded = -Math.abs(negMarks);
        }

        totalScore += awarded;
        updateAnswer.run(isCorrect ? 1 : 0, awarded, r.answer_id);
      }

      const attemptedTotal = correctCount + incorrectCount;
      const accuracyPct = attemptedTotal > 0 ? Number(((correctCount / attemptedTotal) * 100).toFixed(1)) : 0;
      const maxTimeSec = test.duration_minutes * 60;
      const timeTaken = Math.min(
        maxTimeSec,
        Math.max(1, Math.round(Number(body.timeTakenSeconds || 0)))
      );

      // Fair leaderboard eligibility: at least 1 question answered
      const eligible = attemptedTotal > 0 ? 1 : 0;
      const finalStatus = body.autoSubmit ? "auto_submitted" : "submitted";

      db.prepare(
        `
        UPDATE attempts
        SET status = ?,
            submitted_at = datetime('now'),
            time_taken_seconds = ?,
            total_score = ?,
            max_score = ?,
            correct_count = ?,
            incorrect_count = ?,
            unattempted_count = ?,
            accuracy_pct = ?,
            is_eligible_for_leaderboard = ?
        WHERE id = ?
      `
      ).run(
        finalStatus,
        timeTaken,
        Number(totalScore.toFixed(2)),
        Number(maxScore.toFixed(2)),
        correctCount,
        incorrectCount,
        unattemptedCount,
        accuracyPct,
        eligible,
        attemptId
      );

      // Gamification points & badges
      const earnedPoints = 30 + correctCount * 10;
      db.prepare(`UPDATE users SET points = points + ?, last_active_date = date('now') WHERE id = ?`).run(
        earnedPoints,
        user.id
      );

      if (accuracyPct >= 80 && attemptedTotal >= 3) {
        db.prepare(`INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, 'bdg-accuracy-80')`).run(
          user.id
        );
      }

      db.exec("COMMIT;");
    } catch (err) {
      db.exec("ROLLBACK;");
      throw err;
    }

    return NextResponse.json({
      attemptId,
      totalScore: Number(totalScore.toFixed(2)),
      maxScore,
      correctCount,
      incorrectCount,
      unattemptedCount
    });
  } catch (err) {
    console.error("Submit attempt error:", err);
    return NextResponse.json({ error: "Failed to submit attempt." }, { status: 500 });
  }
}
