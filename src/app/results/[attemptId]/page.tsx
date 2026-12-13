import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Award, CheckCircle2, XCircle, MinusCircle, Clock, Trophy, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { computePercentile } from "@/lib/scoring";
import { AiExplainButton, PrintCertificateButton } from "@/components/ResultActionsClient";
import type { QuestionOption } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ResultDetailPage({
  params
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const { attemptId } = await params;
  const db = getDb();

  const attempt = db
    .prepare(
      `
      SELECT a.*, m.title_en, m.title_hi, m.duration_minutes, m.slug as test_slug
      FROM attempts a
      JOIN mock_tests m ON m.id = a.test_id
      WHERE a.id = ? AND (a.user_id = ? OR ? = 'admin')
    `
    )
    .get(attemptId, user.id, user.role) as
    | {
        id: string;
        user_id: string;
        test_id: string;
        status: string;
        submitted_at: string | null;
        time_taken_seconds: number;
        total_score: number;
        max_score: number;
        correct_count: number;
        incorrect_count: number;
        unattempted_count: number;
        accuracy_pct: number;
        title_en: string;
        title_hi: string;
      }
    | undefined;

  if (!attempt) notFound();
  if (attempt.status === "in_progress") {
    redirect(`/tests/${attempt.test_id}/attempt?attemptId=${attempt.id}`);
  }

  const comparableScores = (
    db
      .prepare(
        `SELECT total_score FROM attempts WHERE test_id = ? AND status != 'in_progress' AND is_eligible_for_leaderboard = 1`
      )
      .all(attempt.test_id) as Array<{ total_score: number }>
  ).map((r) => r.total_score);

  const { rank, totalParticipants, percentile } = computePercentile(
    attempt.total_score,
    comparableScores
  );

  const details = db
    .prepare(
      `
      SELECT aa.*, q.question_type, q.question_text_en, q.question_text_hi,
             q.options_json, q.correct_answer_json, q.explanation_en, q.source_type, q.source_reference,
             COALESCE(t.name_en, 'General') as topic_name,
             COALESCE(s.name_en, 'General') as subject_name
      FROM attempt_answers aa
      JOIN questions q ON q.id = aa.question_id
      LEFT JOIN topics t ON t.id = q.topic_id
      LEFT JOIN subjects s ON s.id = q.subject_id
      WHERE aa.attempt_id = ?
    `
    )
    .all(attempt.id) as Array<{
    id: string;
    question_id: string;
    selected_answer_json: string | null;
    is_correct: number;
    marks_awarded: number;
    time_spent_seconds: number;
    question_type: string;
    question_text_en: string;
    options_json: string;
    correct_answer_json: string;
    explanation_en: string;
    source_type: string;
    source_reference: string;
    topic_name: string;
    subject_name: string;
  }>;

  // Topic-wise aggregation
  const topicMap = new Map<string, { total: number; correct: number; marks: number }>();
  for (const row of details) {
    const curr = topicMap.get(row.topic_name) || { total: 0, correct: 0, marks: 0 };
    curr.total += 1;
    if (row.is_correct === 1) curr.correct += 1;
    curr.marks += row.marks_awarded;
    topicMap.set(row.topic_name, curr);
  }
  const topicBreakdown = Array.from(topicMap.entries());

  const scorePct = attempt.max_score > 0 ? Math.round((attempt.total_score / attempt.max_score) * 100) : 0;
  const mins = Math.floor(attempt.time_taken_seconds / 60);
  const secs = attempt.time_taken_seconds % 60;

  return (
    <div className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8 space-y-8">
      {/* Header Summary Card */}
      <section className="bloom-card-lavender rounded-[24px] p-7 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[var(--surface-card)] text-xs font-semibold uppercase">
              {attempt.status === "auto_submitted" ? "Auto-Submitted at Expiry" : "Completed Attempt"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">{attempt.title_en}</h1>
            <p className="text-xs text-[var(--ink-secondary)]">{attempt.title_hi}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/tests/${attempt.test_id}`}
              className="h-9 px-4 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-semibold inline-flex items-center"
            >
              Re-attempt Test
            </Link>
            <Link
              href="/dashboard"
              className="h-9 px-4 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center gap-1"
            >
              Dashboard <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Total Score</span>
            <strong className="text-2xl font-semibold">
              {attempt.total_score} <span className="text-sm text-[var(--ink-muted)]">/ {attempt.max_score}</span>
            </strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Accuracy</span>
            <strong className="text-2xl font-semibold">{attempt.accuracy_pct}%</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Correct / Wrong</span>
            <strong className="text-lg font-semibold">
              <span className="text-emerald-600">{attempt.correct_count}</span> /{" "}
              <span className="text-rose-600">{attempt.incorrect_count}</span>
            </strong>
            <span className="block text-[11px] text-[var(--ink-muted)]">
              {attempt.unattempted_count} unattempted
            </span>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Time Taken</span>
            <strong className="text-xl font-semibold inline-flex items-center gap-1">
              <Clock className="w-4 h-4" aria-hidden="true" /> {mins}m {secs}s
            </strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Rank</span>
            <strong className="text-xl font-semibold inline-flex items-center gap-1">
              <Trophy className="w-4 h-4 text-amber-500" aria-hidden="true" /> #{rank}
            </strong>
            <span className="block text-[11px] text-[var(--ink-muted)]">of {totalParticipants} comparable</span>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-4">
            <span className="text-xs text-[var(--ink-muted)] block">Percentile</span>
            <strong className="text-xl font-semibold">
              {percentile !== null ? `${percentile}%ile` : "Provisional"}
            </strong>
            {percentile === null && (
              <span className="block text-[10px] text-[var(--ink-muted)]">Needs 3+ attempts</span>
            )}
          </div>
        </div>
      </section>

      {/* Topic-Wise Breakdown + Certificate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bloom-card-white rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-medium">Topic-Wise Performance</h2>
          {topicBreakdown.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              Topic breakdown is available on newly submitted detailed attempts.
            </p>
          ) : (
            <div className="space-y-3.5">
              {topicBreakdown.map(([topicName, stats]) => {
                const pct = Math.round((stats.correct / Math.max(1, stats.total)) * 100);
                return (
                  <div key={topicName} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>{topicName}</span>
                      <span>
                        {stats.correct}/{stats.total} correct ({pct}%) • Net {stats.marks} marks
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--surface-page)] overflow-hidden">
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
        </section>

        <section className="lg:col-span-5 bloom-card-midnight rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c8c5de]">
            <Award className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>Performance Certificate</span>
          </div>
          {scorePct >= 60 ? (
            <>
              <h2 className="text-xl font-medium text-white">Certificate of Merit Unlocked</h2>
              <p className="text-xs text-[#c8c5de] leading-relaxed">
                Awarded to <strong>{user.name}</strong> for achieving <strong>{scorePct}%</strong> ({attempt.total_score}/{attempt.max_score}) in <strong>{attempt.title_en}</strong>.
              </p>
              <PrintCertificateButton />
            </>
          ) : (
            <>
              <h2 className="text-xl font-medium text-white">Score 60%+ to Unlock Certificate</h2>
              <p className="text-xs text-[#c8c5de]">
                You scored {scorePct}%. Review the explanations below, practice weak topics in AI Studio, and re-attempt to earn your merit certificate.
              </p>
            </>
          )}
        </section>
      </div>

      {/* Question-by-Question Detailed Explanations */}
      <section className="space-y-4">
        <h2 className="text-xl font-medium">Detailed Answer Key &amp; Explanations</h2>
        <div className="space-y-4">
          {details.map((row, idx) => {
            const selected = row.selected_answer_json ? JSON.parse(row.selected_answer_json) : null;
            const correct = JSON.parse(row.correct_answer_json);
            const opts = JSON.parse(row.options_json || "[]") as QuestionOption[];
            const attempted = selected !== null && selected !== undefined && selected !== "";

            const formatAnswer = (val: unknown) => {
              if (val === null || val === undefined || val === "") return "Unattempted";
              if (Array.isArray(val)) return val.map((v) => String(v).toUpperCase()).join(", ");
              if (typeof val === "object") {
                return Object.entries(val as Record<string, string>)
                  .map(([k, v]) => `${k} -> ${v}`)
                  .join(" | ");
              }
              const matchedOpt = opts.find((o) => o.id === String(val));
              return matchedOpt ? `${String(val).toUpperCase()}. ${matchedOpt.text_en}` : String(val);
            };

            return (
              <article key={row.id} className="bloom-card-white rounded-2xl p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">Question {idx + 1}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--surface-lavender-soft)] font-medium">
                      {row.subject_name} • {row.topic_name}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)]">{row.source_reference}</span>
                  </div>

                  {!attempted ? (
                    <span className="inline-flex items-center gap-1 text-[var(--ink-muted)] font-semibold">
                      <MinusCircle className="w-4 h-4" aria-hidden="true" /> Unattempted (0)
                    </span>
                  ) : row.is_correct === 1 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Correct (+{row.marks_awarded})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                      <XCircle className="w-4 h-4" aria-hidden="true" /> Incorrect ({row.marks_awarded})
                    </span>
                  )}
                </div>

                <p className="font-medium text-sm sm:text-base">{row.question_text_en}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[var(--surface-page)] rounded-xl p-3.5">
                  <div>
                    <span className="block text-[var(--ink-muted)]">Your Response</span>
                    <strong className={row.is_correct === 1 ? "text-emerald-700 dark:text-emerald-400" : ""}>
                      {formatAnswer(selected)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[var(--ink-muted)]">Correct Answer</span>
                    <strong className="text-emerald-700 dark:text-emerald-400">{formatAnswer(correct)}</strong>
                  </div>
                </div>

                <div className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  <strong className="text-[var(--ink-primary)]">Explanation: </strong>
                  {row.explanation_en}
                </div>

                <AiExplainButton questionId={row.question_id} />
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
