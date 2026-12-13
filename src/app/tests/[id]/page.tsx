import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, CheckCircle2, AlertTriangle, Layers } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getTestDetails } from "@/lib/queries";
import { StartTestCard } from "@/components/StartTestCard";

export const dynamic = "force-dynamic";

export default async function TestOverviewPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const details = getTestDetails(id);
  if (!details) notFound();

  const user = await getCurrentUser();
  let initialBookmarked = false;
  if (user) {
    const bmk = getDb()
      .prepare(`SELECT id FROM bookmarks WHERE user_id = ? AND target_type = 'test' AND target_id = ?`)
      .get(user.id, details.test.id);
    initialBookmarked = Boolean(bmk);
  }

  const { test, sections, questionsCount } = details;

  return (
    <div className="mx-auto max-w-[66rem] px-4 sm:px-8 py-8 space-y-8">
      <Link href="/exams" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)] hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Back to Mock Tests
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bloom-card-lavender rounded-[24px] p-7 sm:p-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-card)] uppercase">
                {test.test_type.replace("_", " ")}
              </span>
              {test.exam_name_en && (
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-card)]">{test.exam_name_en}</span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-[#211e3d] text-white capitalize">
                {test.difficulty}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">{test.title_en}</h1>
            <p className="text-sm text-[var(--ink-secondary)]">{test.title_hi}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              <div className="rounded-xl bg-[var(--surface-card)]/90 p-3">
                <span className="block text-xs text-[var(--ink-muted)]">Questions</span>
                <strong className="text-lg">{questionsCount || test.total_questions}</strong>
              </div>
              <div className="rounded-xl bg-[var(--surface-card)]/90 p-3">
                <span className="block text-xs text-[var(--ink-muted)]">Total Marks</span>
                <strong className="text-lg">{test.total_marks}</strong>
              </div>
              <div className="rounded-xl bg-[var(--surface-card)]/90 p-3">
                <span className="block text-xs text-[var(--ink-muted)]">Duration</span>
                <strong className="text-lg inline-flex items-center gap-1">
                  <Clock className="w-4 h-4" aria-hidden="true" /> {test.duration_minutes}m
                </strong>
              </div>
              <div className="rounded-xl bg-[var(--surface-card)]/90 p-3">
                <span className="block text-xs text-[var(--ink-muted)]">Marking</span>
                <strong className="text-lg">+{test.marks_per_question} / -{test.negative_marks}</strong>
              </div>
            </div>
          </div>

          {sections.length > 0 && (
            <section className="bloom-card-white rounded-2xl p-6 space-y-3">
              <h2 className="font-semibold text-base inline-flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                Section Structure
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sections.map((s) => (
                  <div key={s.id} className="rounded-xl border border-[var(--border-subtle)] p-3.5 text-sm">
                    <div className="font-semibold">{s.name_en}</div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                      {s.name_hi} • {s.time_limit_minutes ? `${s.time_limit_minutes} min section cap` : "Flexible timing"}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="bloom-card-white rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-base inline-flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              General CBT Instructions
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] whitespace-pre-line leading-relaxed">
              {test.instructions_en}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#5cb85c] text-white grid place-items-center font-bold">1</span>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#dc3545] text-white grid place-items-center font-bold">2</span>
                <span>Not Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#337ab7] text-white grid place-items-center font-bold">3</span>
                <span>Marked Review</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-page)] grid place-items-center font-bold">4</span>
                <span>Not Visited</span>
              </div>
            </div>
            <div className="text-xs text-[var(--ink-muted)] flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Question Randomization: {test.randomize_questions ? "Enabled" : "Standard Order"} • Bilingual EN/हिं supported inside exam.</span>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <StartTestCard
            testId={test.id}
            isPremium={test.is_premium === 1}
            isSignedIn={Boolean(user)}
            userPlan={user?.subscriptionPlan || "free"}
            initialBookmarked={initialBookmarked}
          />
        </aside>
      </div>
    </div>
  );
}
