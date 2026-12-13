import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, Bookmark, Clock, Flame, Sparkles, TrendingUp, ArrowRight, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const db = getDb();

  const attempts = db
    .prepare(
      `
      SELECT a.*, m.title_en, m.test_type, m.duration_minutes
      FROM attempts a
      JOIN mock_tests m ON m.id = a.test_id
      WHERE a.user_id = ?
      ORDER BY COALESCE(a.submitted_at, a.started_at) DESC
      LIMIT 12
    `
    )
    .all(user.id) as Array<{
    id: string;
    test_id: string;
    status: string;
    submitted_at: string | null;
    started_at: string;
    time_taken_seconds: number;
    total_score: number;
    max_score: number;
    correct_count: number;
    incorrect_count: number;
    accuracy_pct: number;
    title_en: string;
    test_type: string;
  }>;

  const submittedAttempts = attempts.filter((a) => a.status !== "in_progress");
  const avgAccuracy =
    submittedAttempts.length > 0
      ? (submittedAttempts.reduce((s, a) => s + a.accuracy_pct, 0) / submittedAttempts.length).toFixed(1)
      : "0.0";

  const speedRow = db
    .prepare(
      `
      SELECT COALESCE(AVG(aa.time_spent_seconds), 0) as avg_sec
      FROM attempt_answers aa
      JOIN attempts a ON a.id = aa.attempt_id
      WHERE a.user_id = ? AND aa.time_spent_seconds > 0
    `
    )
    .get(user.id) as { avg_sec: number };

  const subjectProgress = db
    .prepare(
      `
      SELECT s.name_en as subject, s.slug,
             COUNT(*) as total_qs,
             SUM(aa.is_correct) as correct_qs
      FROM attempt_answers aa
      JOIN attempts a ON a.id = aa.attempt_id
      JOIN questions q ON q.id = aa.question_id
      JOIN subjects s ON s.id = q.subject_id
      WHERE a.user_id = ? AND aa.status IN ('answered', 'answered_marked')
      GROUP BY s.id
      ORDER BY (CAST(SUM(aa.is_correct) AS REAL) / COUNT(*)) DESC
    `
    )
    .all(user.id) as Array<{ subject: string; slug: string; total_qs: number; correct_qs: number }>;

  const strongest = subjectProgress[0] || null;
  const weakest = subjectProgress.length > 1 ? subjectProgress[subjectProgress.length - 1] : null;

  const liveTests = db
    .prepare(
      `SELECT id, title_en, duration_minutes, total_questions, total_marks FROM mock_tests WHERE is_live = 1 AND status = 'published' LIMIT 4`
    )
    .all() as Array<{
    id: string;
    title_en: string;
    duration_minutes: number;
    total_questions: number;
    total_marks: number;
  }>;

  const recommendedTests = db
    .prepare(
      `
      SELECT m.id, m.title_en, m.difficulty, m.duration_minutes, s.name_en as subject_name
      FROM mock_tests m
      LEFT JOIN subjects s ON s.id = m.subject_id
      WHERE m.status = 'published'
        ${weakest ? "AND s.slug = ?" : ""}
      LIMIT 4
    `
    )
    .all(...(weakest ? [weakest.slug] : [])) as Array<{
    id: string;
    title_en: string;
    difficulty: string;
    duration_minutes: number;
    subject_name: string | null;
  }>;

  const bookmarkedTests = db
    .prepare(
      `SELECT m.id, m.title_en, m.duration_minutes FROM bookmarks b JOIN mock_tests m ON m.id = b.target_id WHERE b.user_id = ? AND b.target_type = 'test' LIMIT 6`
    )
    .all(user.id) as Array<{ id: string; title_en: string; duration_minutes: number }>;

  const bookmarkedQuestions = db
    .prepare(
      `SELECT q.id, q.question_text_en, s.name_en as subject_name FROM bookmarks b JOIN questions q ON q.id = b.target_id LEFT JOIN subjects s ON s.id = q.subject_id WHERE b.user_id = ? AND b.target_type = 'question' LIMIT 6`
    )
    .all(user.id) as Array<{ id: string; question_text_en: string; subject_name: string | null }>;

  const badges = db
    .prepare(
      `SELECT b.name_en, b.description_en FROM user_badges ub JOIN badges b ON b.id = ub.badge_id WHERE ub.user_id = ?`
    )
    .all(user.id) as Array<{ name_en: string; description_en: string }>;

  const certificates = submittedAttempts.filter((a) => a.max_score > 0 && a.total_score / a.max_score >= 0.6);

  return (
    <div className="mx-auto max-w-[74rem] px-4 sm:px-8 py-8 space-y-8">
      {/* Profile & Top KPIs */}
      <section className="bloom-card-lavender rounded-[24px] p-7 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
              Student Preparation Hub
            </p>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">
              Welcome back, {user.name}
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              {user.email} • Plan: <strong className="uppercase">{user.subscriptionPlan}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/ai-studio" className="h-9 px-4 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" /> AI Study Plan
            </Link>
            <Link href="/exams" className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center gap-1.5">
              Attempt Mock Test <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Completed Tests</span>
            <strong className="text-2xl font-semibold">{submittedAttempts.length}</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Avg Accuracy</span>
            <strong className="text-2xl font-semibold">{avgAccuracy}%</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Avg Speed</span>
            <strong className="text-2xl font-semibold">{Math.round(speedRow.avg_sec || 58)}s / Q</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Focus Streak</span>
            <strong className="text-2xl font-semibold inline-flex items-center gap-1">
              <Flame className="w-5 h-5 text-amber-500" aria-hidden="true" /> {user.streakDays}d
            </strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Reward Points</span>
            <strong className="text-2xl font-semibold">{user.points.toLocaleString()}</strong>
          </div>
        </div>
      </section>

      {/* Subject Progress Chart + Strongest/Weakest + Live Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bloom-card-white rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium inline-flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Subject-Wise Accuracy Report
            </h2>
            <Link href="/subjects" className="text-xs font-semibold text-[var(--accent-indigo)] hover:underline">
              Practice Subjects
            </Link>
          </div>

          {subjectProgress.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              Submit your first mock test to generate subject-wise accuracy bars.
            </p>
          ) : (
            <div className="space-y-3.5">
              {subjectProgress.map((sp) => {
                const pct = Math.round((sp.correct_qs / Math.max(1, sp.total_qs)) * 100);
                return (
                  <div key={sp.slug} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>{sp.subject}</span>
                      <span>
                        {sp.correct_qs}/{sp.total_qs} ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-[var(--surface-page)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#4b42b2] dark:bg-[#aba4f7]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)] text-xs">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <span className="text-[var(--ink-muted)] block">Strongest Subject</span>
              <strong className="text-sm text-emerald-800 dark:text-emerald-300">
                {strongest ? strongest.subject : "Attempt a test to unlock"}
              </strong>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3.5">
              <span className="text-[var(--ink-muted)] block">Needs Focus (Weakest)</span>
              <strong className="text-sm text-amber-800 dark:text-amber-300">
                {weakest ? weakest.subject : "Keep practicing"}
              </strong>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 space-y-5">
          <div className="bloom-card-midnight rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-white">Upcoming &amp; Live Tests</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-200 text-[11px] font-semibold">
                LIVE NOW
              </span>
            </div>
            <div className="space-y-2.5">
              {liveTests.map((lt) => (
                <Link
                  key={lt.id}
                  href={`/tests/${lt.id}`}
                  className="block rounded-xl bg-white/10 hover:bg-white/15 p-3.5 transition-colors"
                >
                  <div className="font-semibold text-sm text-white">{lt.title_en}</div>
                  <div className="text-xs text-[#c8c5de] mt-0.5 flex items-center gap-2">
                    <Clock className="w-3 h-3" aria-hidden="true" /> {lt.duration_minutes}m • {lt.total_questions} Qs • {lt.total_marks} Marks
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="bloom-card-white rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Badges &amp; Certificates
            </h2>
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <span key={b.name_en} className="px-3 py-1 rounded-full bg-[var(--surface-lavender-soft)] text-xs font-semibold">
                  {b.name_en}
                </span>
              ))}
            </div>
            <p className="text-xs text-[var(--ink-muted)] pt-1">
              Qualifying Certificates (60%+ score): <strong>{certificates.length}</strong>
            </p>
            {certificates.slice(0, 2).map((c) => (
              <Link
                key={c.id}
                href={`/results/${c.id}`}
                className="flex items-center justify-between text-xs rounded-xl border border-[var(--border-subtle)] p-2.5 hover:border-[var(--accent-indigo)]"
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Award className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" /> {c.title_en}
                </span>
                <span className="text-[var(--accent-indigo)] font-semibold">View</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Test History + Recommended & Bookmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bloom-card-white rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-medium">Recent Attempts &amp; Test History</h2>
          {attempts.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">No attempts yet. Start any mock test to see history here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[30rem]">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)] uppercase">
                    <th className="py-2.5 pr-3">Mock Test</th>
                    <th className="py-2.5 px-2">Score</th>
                    <th className="py-2.5 px-2">Accuracy</th>
                    <th className="py-2.5 pl-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a.id} className="border-b border-[var(--border-subtle)] last:border-0">
                      <td className="py-3 pr-3 font-medium">
                        {a.title_en}
                        <span className="block text-[11px] text-[var(--ink-muted)] capitalize">
                          {a.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-semibold">
                        {a.total_score} / {a.max_score}
                      </td>
                      <td className="py-3 px-2">{a.accuracy_pct}%</td>
                      <td className="py-3 pl-2 text-right">
                        <Link
                          href={a.status === "in_progress" ? `/tests/${a.test_id}/attempt?attemptId=${a.id}` : `/results/${a.id}`}
                          className="text-[var(--accent-indigo)] font-semibold hover:underline"
                        >
                          {a.status === "in_progress" ? "Resume" : "Report"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 space-y-5">
          <div className="bloom-card-white rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold">Recommended Practice Tests</h2>
            <div className="space-y-2">
              {recommendedTests.map((rt) => (
                <Link
                  key={rt.id}
                  href={`/tests/${rt.id}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3 text-xs hover:border-[var(--accent-indigo)]"
                >
                  <div>
                    <strong className="block text-sm font-medium">{rt.title_en}</strong>
                    <span className="text-[var(--ink-muted)]">
                      {rt.subject_name || "Mixed"} • {rt.duration_minutes}m
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bloom-card-white rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold inline-flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Saved Tests &amp; Questions
            </h2>
            {bookmarkedTests.length === 0 && bookmarkedQuestions.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                Bookmark questions during exams or tests on their overview page to revisit them here.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {bookmarkedTests.map((bt) => (
                  <li key={bt.id}>
                    <Link href={`/tests/${bt.id}`} className="block rounded-lg bg-[var(--surface-page)] p-2.5 font-medium hover:underline">
                      Test: {bt.title_en}
                    </Link>
                  </li>
                ))}
                {bookmarkedQuestions.map((bq) => (
                  <li key={bq.id} className="rounded-lg bg-[var(--surface-page)] p-2.5 text-[var(--ink-secondary)]">
                    <span className="font-semibold text-[var(--ink-primary)]">{bq.subject_name}: </span>
                    {bq.question_text_en}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
