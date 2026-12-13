import React from "react";
import Link from "next/link";
import { Trophy, Flame, ShieldCheck, Award } from "lucide-react";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage({
  searchParams
}: {
  searchParams: Promise<{ period?: string; exam?: string }>;
}) {
  const sp = await searchParams;
  const period = sp.period === "daily" || sp.period === "weekly" || sp.period === "monthly" ? sp.period : "all";
  const examSlug = sp.exam || "";
  const db = getDb();

  const dateFilter =
    period === "daily"
      ? "AND a.submitted_at >= datetime('now', '-1 day')"
      : period === "weekly"
      ? "AND a.submitted_at >= datetime('now', '-7 days')"
      : period === "monthly"
      ? "AND a.submitted_at >= datetime('now', '-30 days')"
      : "";

  const examFilter = examSlug ? "AND e.slug = ?" : "";
  const params = examSlug ? [examSlug] : [];

  const leaders = db
    .prepare(
      `
      SELECT u.id, u.name, u.points, u.streak_days,
             COUNT(a.id) as eligible_attempts,
             ROUND(AVG(a.accuracy_pct), 1) as avg_accuracy,
             ROUND(SUM(a.total_score), 1) as cumulative_score
      FROM users u
      JOIN attempts a ON a.user_id = u.id
      JOIN mock_tests m ON m.id = a.test_id
      LEFT JOIN examinations e ON e.id = m.exam_id
      WHERE a.status != 'in_progress'
        AND a.is_eligible_for_leaderboard = 1
        ${dateFilter}
        ${examFilter}
      GROUP BY u.id
      ORDER BY cumulative_score DESC, avg_accuracy DESC
      LIMIT 20
    `
    )
    .all(...params) as Array<{
    id: string;
    name: string;
    points: number;
    streak_days: number;
    eligible_attempts: number;
    avg_accuracy: number;
    cumulative_score: number;
  }>;

  const exams = db
    .prepare(`SELECT slug, name_en FROM examinations WHERE is_featured = 1 ORDER BY name_en ASC`)
    .all() as Array<{ slug: string; name_en: string }>;

  const badges = db.prepare(`SELECT * FROM badges ORDER BY points_required ASC`).all() as Array<{
    id: string;
    name_en: string;
    description_en: string;
    points_required: number;
  }>;

  const periods = [
    { key: "all", label: "All-Time" },
    { key: "monthly", label: "Monthly" },
    { key: "weekly", label: "Weekly" },
    { key: "daily", label: "Daily" }
  ];

  return (
    <div className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8 space-y-8">
      <header className="bloom-card-lavender rounded-[24px] p-7 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
          <Trophy className="w-4 h-4" aria-hidden="true" />
          <span>Fair Competitive Rankings</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
          All-India Leaderboard &amp; Milestones
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] max-w-[58ch]">
          Rankings include only verified, completed attempts (<code>is_eligible_for_leaderboard = 1</code>) so incomplete or empty submissions never skew scores.
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          {periods.map((p) => (
            <Link
              key={p.key}
              href={`/leaderboard?period=${p.key}${examSlug ? `&exam=${examSlug}` : ""}`}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                period === p.key
                  ? "bloom-pill-btn"
                  : "bg-[var(--surface-card)] border border-[var(--border-subtle)]"
              }`}
            >
              {p.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
          <Link
            href={`/leaderboard?period=${period}`}
            className={`px-3 py-1 rounded-full border ${
              !examSlug ? "border-[var(--accent-indigo)] bg-[var(--surface-card)] font-semibold" : "border-[var(--border-subtle)]"
            }`}
          >
            All Exams
          </Link>
          {exams.map((ex) => (
            <Link
              key={ex.slug}
              href={`/leaderboard?period=${period}&exam=${ex.slug}`}
              className={`px-3 py-1 rounded-full border ${
                examSlug === ex.slug
                  ? "border-[var(--accent-indigo)] bg-[var(--surface-card)] font-semibold"
                  : "border-[var(--border-subtle)]"
              }`}
            >
              {ex.name_en}
            </Link>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bloom-card-white rounded-2xl p-6">
          <h2 className="text-lg font-medium mb-4">Standings ({periods.find((p) => p.key === period)?.label})</h2>
          {leaders.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)] py-6 text-center">
              No qualifying submitted attempts in this window yet. Attempt a test to claim #1!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse min-w-[32rem]">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--ink-muted)]">
                    <th className="py-2.5 pr-3">Rank</th>
                    <th className="py-2.5 px-3">Aspirant</th>
                    <th className="py-2.5 px-3">Tests</th>
                    <th className="py-2.5 px-3">Accuracy</th>
                    <th className="py-2.5 px-3">Streak</th>
                    <th className="py-2.5 pl-3 text-right">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {leaders.map((row, idx) => (
                    <tr key={row.id} className="border-b border-[var(--border-subtle)] last:border-0">
                      <td className="py-3 pr-3 font-semibold">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-3 font-medium">
                        {row.name}
                        <span className="block text-[11px] text-[var(--ink-muted)]">{row.points} pts</span>
                      </td>
                      <td className="py-3 px-3 text-xs">{row.eligible_attempts}</td>
                      <td className="py-3 px-3 text-xs font-semibold">{row.avg_accuracy}%</td>
                      <td className="py-3 px-3 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" /> {row.streak_days}d
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right font-semibold text-[var(--accent-indigo)]">
                        {row.cumulative_score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bloom-card-midnight rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-white inline-flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-300" aria-hidden="true" />
              Achievements &amp; Badges
            </h2>
            <div className="space-y-2.5">
              {badges.map((b) => (
                <div key={b.id} className="rounded-xl bg-white/10 p-3 text-xs">
                  <strong className="block text-white">{b.name_en}</strong>
                  <span className="text-[#c8c5de]">{b.description_en}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bloom-card-white rounded-2xl p-5 text-xs text-[var(--ink-secondary)] space-y-2">
            <div className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Fair Ranking Policy
            </div>
            <p>
              Attempts with zero answered questions are excluded from official rank tables. Ties break by higher accuracy percentage.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
