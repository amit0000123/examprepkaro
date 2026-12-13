import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { computeQuestionHash, getDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await requireUser(["admin", "teacher", "editor"]);
    const body = (await req.json()) as {
      mode?: "single" | "bulk_csv";
      csvText?: string;
      question?: {
        subjectId: string;
        topicId: string;
        examId?: string;
        questionType: string;
        difficulty: string;
        questionTextEn: string;
        questionTextHi?: string;
        options: Array<{ id: string; text_en: string; text_hi?: string }>;
        correctAnswer: unknown;
        explanationEn: string;
        sourceType?: "original" | "pyq_verified";
        sourceReference?: string;
      };
    };

    const db = getDb();

    if (body.mode === "bulk_csv") {
      const lines = String(body.csvText || "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) {
        return NextResponse.json({ error: "CSV payload is empty." }, { status: 400 });
      }

      let inserted = 0;
      let duplicates = 0;
      const insertStmt = db.prepare(`
        INSERT INTO questions (
          id, subject_id, topic_id, question_type, difficulty,
          question_text_en, question_text_hi, options_json, correct_answer_json,
          explanation_en, marks, negative_marks, source_type, source_reference,
          language, version, content_hash, review_status
        ) VALUES (?, ?, ?, 'mcq_single', ?, ?, ?, ?, ?, ?, 2, 0.5, 'original', 'Bulk CSV Import', 'bilingual', 1, ?, 'approved')
      `);

      for (const line of lines) {
        if (line.toLowerCase().startsWith("question_text")) continue;
        // Format: question_text|optA|optB|optC|optD|correct(a/b/c/d)|explanation|subjectId|topicId|difficulty
        const parts = line.split("|").map((p) => p.trim());
        if (parts.length < 7) continue;
        const [qText, optA, optB, optC, optD, correct, explanation, subjId, topId, diff] = parts;
        const opts = [
          { id: "a", text_en: optA },
          { id: "b", text_en: optB },
          { id: "c", text_en: optC },
          { id: "d", text_en: optD }
        ];
        const optsJson = JSON.stringify(opts);
        const hash = computeQuestionHash(qText, optsJson);
        const dup = db.prepare(`SELECT id FROM questions WHERE content_hash = ?`).get(hash);
        if (dup) {
          duplicates++;
          continue;
        }
        insertStmt.run(
          `q-csv-${crypto.randomUUID().slice(0, 8)}`,
          subjId || "sub-gk",
          topId || "top-history",
          diff === "easy" || diff === "hard" ? diff : "medium",
          qText,
          qText,
          optsJson,
          JSON.stringify(correct.toLowerCase()),
          explanation || "Imported from CSV bank.",
          hash
        );
        inserted++;
      }

      return NextResponse.json({ ok: true, inserted, duplicates });
    }

    const q = body.question;
    if (!q || !q.questionTextEn) {
      return NextResponse.json({ error: "Question details are required." }, { status: 400 });
    }

    const optsJson = JSON.stringify(q.options || []);
    const hash = computeQuestionHash(q.questionTextEn, optsJson);
    const existing = db.prepare(`SELECT id FROM questions WHERE content_hash = ?`).get(hash);
    if (existing) {
      return NextResponse.json({ error: "Duplicate question detected in Question Bank." }, { status: 409 });
    }

    const id = `q-adm-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare(
      `INSERT INTO questions (
        id, subject_id, topic_id, exam_id, question_type, difficulty,
        question_text_en, question_text_hi, options_json, correct_answer_json,
        explanation_en, explanation_hi, marks, negative_marks,
        source_type, source_reference, language, version, content_hash, review_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 2, 0.5, ?, ?, 'bilingual', 1, ?, 'approved')`
    ).run(
      id,
      q.subjectId || "sub-gk",
      q.topicId || "top-polity",
      q.examId || null,
      q.questionType || "mcq_single",
      q.difficulty || "medium",
      q.questionTextEn,
      q.questionTextHi || q.questionTextEn,
      optsJson,
      JSON.stringify(q.correctAnswer ?? "a"),
      q.explanationEn || "Verified solution.",
      q.explanationEn || "सत्यापित व्याख्या।",
      q.sourceType === "pyq_verified" ? "pyq_verified" : "original",
      q.sourceReference || "Editorial Question Bank",
      hash
    );

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Staff role required." }, { status: 403 });
    console.error("Question create error:", err);
    return NextResponse.json({ error: "Failed to save question." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireUser(["admin", "teacher", "editor"]);
    const body = (await req.json()) as { questionId?: string; decision?: "approved" | "rejected" };
    if (!body.questionId || (body.decision !== "approved" && body.decision !== "rejected")) {
      return NextResponse.json({ error: "Invalid review decision." }, { status: 400 });
    }

    const db = getDb();
    const newSourceType = body.decision === "approved" ? "ai_reviewed" : "ai_pending";
    db.prepare(
      `UPDATE questions SET review_status = ?, source_type = ?, version = version + 1 WHERE id = ?`
    ).run(body.decision, newSourceType, body.questionId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Staff role required." }, { status: 403 });
    return NextResponse.json({ error: "Review failed." }, { status: 500 });
  }
}
