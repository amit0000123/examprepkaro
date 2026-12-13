import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Flame, Lock } from "lucide-react";
import { getExamBySlug, queryMockTests } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ExamDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exam = getExamBySlug(slug);
  if (!exam) notFound();

  const testsData = queryMockTests({ exam: exam.slug, limit: 30 });

  return (
    <div className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8 space-y-8">
      <Link href="/exams" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)] hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Back to Examination Directory
      </Link>

      <header className="bloom-card-lavender rounded-[24px] p-7 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-[44rem]">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-card)]">{exam.group_name}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-card)]">{exam.category_name_en}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#211e3d] text-white">{exam.code}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
            {exam.name_en} <span className="text-xl text-[var(--ink-secondary)]">({exam.name_hi})</span>
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">{exam.description}</p>
        </div>
        <div className="text-sm shrink-0 space-y-1">
          <p className="text-xs text-[var(--ink-muted)]">Conducting Body: <strong>{exam.conducting_body}</strong></p>
          <p className="text-xs text-[var(--ink-muted)]">Available Mocks: <strong>{testsData.total} Tests</strong></p>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-medium">Available Mock Tests for {exam.name_en}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {testsData.items.map((t) => (
            <article key={t.id} className="bloom-card-white rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-lavender-soft)] font-semibold uppercase">
                    {t.test_type.replace("_", " ")}
                  </span>
                  <div className="flex items-center gap-2">
                    {t.is_live === 1 && (
                      <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                        <Flame className="w-3.5 h-3.5" aria-hidden="true" /> Live
                      </span>
                    )}
                    {t.is_premium === 1 ? (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                        <Lock className="w-3 h-3" aria-hidden="true" /> Pass
                      </span>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Free</span>
                    )}
                  </div>
                </div>
                <h3 className="font-semibold text-base leading-snug">{t.title_en}</h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {t.total_questions} Questions • {t.total_marks} Marks • +{t.marks_per_question} / -{t.negative_marks}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {t.duration_minutes} mins
                </span>
                <Link href={`/tests/${t.id}`} className="h-8 px-4 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center">
                  Start Test
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
