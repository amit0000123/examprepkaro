import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    await requireUser(["admin", "teacher", "editor"]);
    const db = getDb();
    const stats = {
      users: (db.prepare(`SELECT COUNT(*) as c FROM users`).get() as { c: number }).c,
      tests: (db.prepare(`SELECT COUNT(*) as c FROM mock_tests`).get() as { c: number }).c,
      questions: (db.prepare(`SELECT COUNT(*) as c FROM questions`).get() as { c: number }).c,
      pendingAi: (db.prepare(`SELECT COUNT(*) as c FROM questions WHERE review_status = 'pending_review'`).get() as { c: number }).c,
      attempts: (db.prepare(`SELECT COUNT(*) as c FROM attempts WHERE status != 'in_progress'`).get() as { c: number }).c
    };
    const pendingQuestions = db
      .prepare(
        `SELECT q.*, s.name_en as subject_name, t.name_en as topic_name
         FROM questions q
         LEFT JOIN subjects s ON s.id = q.subject_id
         LEFT JOIN topics t ON t.id = q.topic_id
         WHERE q.review_status = 'pending_review'
         ORDER BY q.created_at DESC LIMIT 25`
      )
      .all();
    const students = db
      .prepare(
        `SELECT id, name, email, role, points, streak_days, subscription_plan, created_at FROM users ORDER BY created_at DESC LIMIT 25`
      )
      .all();
    const announcements = db.prepare(`SELECT * FROM announcements ORDER BY created_at DESC`).all();
    const plans = db.prepare(`SELECT * FROM subscription_plans ORDER BY price_inr ASC`).all();
    const coupons = db.prepare(`SELECT * FROM coupons`).all();
    return NextResponse.json({ stats, pendingQuestions, students, announcements, plans, coupons });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Admin/Staff role required." }, { status: 403 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["admin", "teacher", "editor"]);
    const body = (await req.json()) as Record<string, unknown>;
    const action = String(body.action || "");
    const db = getDb();

    if (action === "create_exam") {
      if (user.role !== "admin") {
        return NextResponse.json({ error: "Only administrators can create examinations." }, { status: 403 });
      }
      const nameEn = String(body.nameEn || "").trim();
      const categoryId = String(body.categoryId || "").trim();
      const code = String(body.code || "EXAM").trim().toUpperCase();
      if (!nameEn || !categoryId) {
        return NextResponse.json({ error: "Examination name and category are required." }, { status: 400 });
      }
      const slug = `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36).slice(-3)}`;
      const id = `ex-${slug}`;
      db.prepare(
        `INSERT INTO examinations (id, category_id, slug, name_en, name_hi, code, conducting_body, description, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
      ).run(
        id,
        categoryId,
        slug,
        nameEn,
        String(body.nameHi || nameEn),
        code,
        String(body.conductingBody || "National Board"),
        String(body.description || "Custom configured examination series.")
      );
      return NextResponse.json({ ok: true, id, slug }, { status: 201 });
    }

    if (action === "create_test") {
      const titleEn = String(body.titleEn || "").trim();
      if (!titleEn) {
        return NextResponse.json({ error: "Test title is required." }, { status: 400 });
      }
      const testId = `test-adm-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `${titleEn.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36).slice(-4)}`;
      const duration = Math.max(5, Number(body.durationMinutes || 20));
      const marksPerQ = Math.max(0.5, Number(body.marksPerQuestion || 2));
      const negMarks = Math.max(0, Number(body.negativeMarks ?? 0.5));
      const subjectId = String(body.subjectId || "sub-reasoning");
      const qRows = db
        .prepare(`SELECT id FROM questions WHERE review_status = 'approved' AND subject_id = ? LIMIT 10`)
        .all(subjectId) as Array<{ id: string }>;
      const fallbackQs =
        qRows.length > 0
          ? qRows
          : (db.prepare(`SELECT id FROM questions WHERE review_status = 'approved' LIMIT 5`).all() as Array<{ id: string }>);

      db.prepare(
        `INSERT INTO mock_tests (
          id, exam_id, subject_id, slug, title_en, title_hi, test_type, difficulty,
          duration_minutes, total_questions, total_marks, marks_per_question, negative_marks,
          is_premium, is_live, randomize_questions, randomize_options, instructions_en, instructions_hi, status, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
      ).run(
        testId,
        body.examId ? String(body.examId) : null,
        subjectId,
        slug,
        titleEn,
        String(body.titleHi || titleEn),
        String(body.testType || "full_length"),
        String(body.difficulty || "medium"),
        duration,
        fallbackQs.length,
        fallbackQs.length * marksPerQ,
        marksPerQ,
        negMarks,
        body.isPremium ? 1 : 0,
        body.isLive ? 1 : 0,
        body.randomizeQuestions ? 1 : 0,
        body.randomizeOptions ? 1 : 0,
        String(body.instructionsEn || "Follow standard CBT exam instructions."),
        String(body.instructionsEn || "मानक CBT निर्देशों का पालन करें।"),
        user.id
      );

      const secId = `sec-${testId}`;
      db.prepare(`INSERT INTO test_sections (id, test_id, name_en, name_hi, sort_order) VALUES (?, ?, 'Main Section', 'मुख्य खंड', 1)`).run(secId, testId);
      const insTQ = db.prepare(`INSERT OR IGNORE INTO test_questions (test_id, question_id, section_id, sort_order) VALUES (?, ?, ?, ?)`);
      fallbackQs.forEach((q, idx) => insTQ.run(testId, q.id, secId, idx + 1));

      return NextResponse.json({ ok: true, id: testId, slug }, { status: 201 });
    }

    if (action === "create_announcement") {
      const title = String(body.title || "").trim();
      const text = String(body.body || "").trim();
      if (!title || !text) {
        return NextResponse.json({ error: "Title and body required." }, { status: 400 });
      }
      const id = `ann-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(`INSERT INTO announcements (id, title_en, body_en, tag) VALUES (?, ?, ?, ?)`).run(
        id,
        title,
        text,
        String(body.tag || "Notice")
      );
      return NextResponse.json({ ok: true, id }, { status: 201 });
    }

    if (action === "create_coupon") {
      if (user.role !== "admin") {
        return NextResponse.json({ error: "Admin role required." }, { status: 403 });
      }
      const code = String(body.code || "").trim().toUpperCase();
      const discount = Math.min(90, Math.max(5, Number(body.discountPct || 15)));
      if (!code) return NextResponse.json({ error: "Coupon code required." }, { status: 400 });
      db.prepare(`INSERT OR REPLACE INTO coupons (code, discount_pct, max_uses, is_active) VALUES (?, ?, 500, 1)`).run(
        code,
        discount
      );
      return NextResponse.json({ ok: true, code, discount });
    }

    return NextResponse.json({ error: "Unsupported admin action." }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Staff role required." }, { status: 403 });
    console.error("Admin error:", err);
    return NextResponse.json({ error: "Admin action failed." }, { status: 500 });
  }
}
