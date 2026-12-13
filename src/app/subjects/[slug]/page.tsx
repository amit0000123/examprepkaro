import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { listSubjectsWithTopics, queryMockTests } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SubjectDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { subjects, topics } = listSubjectsWithTopics();
  const subject = subjects.find((s) => s.slug === slug);
  if (!subject) notFound();

  const subjTopics = topics.filter((t) => t.subject_id === subject.id);
  const testsData = queryMockTests({ subject: subject.slug, limit: 24 });

  return (
    <div className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8 space-y-8">
      <Link href="/subjects" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)] hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> All Subjects
      </Link>

      <header className="bloom-card-lavender rounded-[24px] p-7 sm:p-10 space-y-4">
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
          {subject.name_en} <span className="text-xl text-[var(--ink-secondary)]">({subject.name_hi})</span>
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] max-w-[52ch]">{subject.description}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          {subjTopics.map((t) => (
            <Link
              key={t.id}
              href={`/exams?subject=${subject.slug}&topic=${t.slug}`}
              className="px-3.5 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-medium hover:border-[var(--accent-indigo)]"
            >
              {t.name_en} <span className="text-[var(--ink-muted)]">({t.name_hi})</span>
            </Link>
          ))}
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-medium">Topic &amp; Chapter Practice Tests ({testsData.total})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {testsData.items.map((t) => (
            <article key={t.id} className="bloom-card-white rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--surface-lavender-soft)] text-[11px] font-semibold uppercase">
                  {t.topic_name_en || t.test_type.replace("_", " ")}
                </span>
                <h3 className="font-semibold text-base leading-snug">{t.title_en}</h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {t.total_questions} Qs • {t.total_marks} Marks • <span className="capitalize">{t.difficulty}</span>
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {t.duration_minutes} mins
                </span>
                <Link href={`/tests/${t.id}`} className="h-8 px-4 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center">
                  Practice
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
