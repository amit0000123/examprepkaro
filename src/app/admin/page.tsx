import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import { listCategoriesWithExams, listSubjectsWithTopics } from "@/lib/queries";
import { AdminStudioClient } from "@/components/AdminStudioClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || !["admin", "teacher", "editor"].includes(user.role)) {
    return (
      <div className="mx-auto max-w-[40rem] px-4 py-16">
        <div className="bloom-card-white rounded-[24px] p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[var(--accent-indigo)] mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-medium">Staff / Admin Role Required</h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {user
              ? `You are currently signed in as ${user.email} (${user.role}). Switch to Admin, Editor, or Teacher in Demo Access to inspect the Admin Studio.`
              : "Please sign in with an Admin, Question Editor, or Teacher account to access the Content & Admin Studio."}
          </p>
          <Link href="/auth" className="inline-flex h-10 px-6 rounded-full bloom-pill-btn text-xs font-semibold items-center">
            Go to Role Switcher / Sign In
          </Link>
        </div>
      </div>
    );
  }

  const db = getDb();
  const { categories, exams } = listCategoriesWithExams();
  const { subjects, topics } = listSubjectsWithTopics();

  const stats = {
    users: (db.prepare(`SELECT COUNT(*) as c FROM users`).get() as { c: number }).c,
    tests: (db.prepare(`SELECT COUNT(*) as c FROM mock_tests`).get() as { c: number }).c,
    questions: (db.prepare(`SELECT COUNT(*) as c FROM questions`).get() as { c: number }).c,
    pendingAi: (db.prepare(`SELECT COUNT(*) as c FROM questions WHERE review_status = 'pending_review'`).get() as { c: number }).c,
    attempts: (db.prepare(`SELECT COUNT(*) as c FROM attempts WHERE status != 'in_progress'`).get() as { c: number }).c
  };

  const pendingQuestions = db
    .prepare(
      `SELECT q.id, q.question_text_en, q.explanation_en, q.difficulty, s.name_en as subject_name, t.name_en as topic_name
       FROM questions q
       LEFT JOIN subjects s ON s.id = q.subject_id
       LEFT JOIN topics t ON t.id = q.topic_id
       WHERE q.review_status = 'pending_review'
       ORDER BY q.created_at DESC LIMIT 25`
    )
    .all() as Parameters<typeof AdminStudioClient>[0]["pendingQuestions"];

  const students = db
    .prepare(`SELECT id, name, email, role, points, subscription_plan FROM users ORDER BY created_at DESC LIMIT 25`)
    .all() as Parameters<typeof AdminStudioClient>[0]["students"];

  const announcements = db
    .prepare(`SELECT id, title_en, body_en, tag FROM announcements ORDER BY created_at DESC`)
    .all() as Parameters<typeof AdminStudioClient>[0]["announcements"];

  const coupons = db
    .prepare(`SELECT code, discount_pct, used_count FROM coupons`)
    .all() as Parameters<typeof AdminStudioClient>[0]["coupons"];

  return (
    <AdminStudioClient
      role={user.role}
      stats={stats}
      categories={categories}
      exams={exams}
      subjects={subjects}
      topics={topics}
      pendingQuestions={toPlain(pendingQuestions)}
      students={toPlain(students)}
      announcements={toPlain(announcements)}
      coupons={toPlain(coupons)}
    />
  );
}
