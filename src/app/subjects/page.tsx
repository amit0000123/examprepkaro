import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { listSubjectsWithTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function SubjectsPage() {
  const { subjects, topics } = listSubjectsWithTopics();

  return (
    <div className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8 space-y-8">
      <header className="bloom-card-lavender rounded-[24px] p-7 sm:p-10 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
          Subject &amp; Topic-Wise Practice
        </p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
          Master Every Subject &amp; Topic
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] max-w-[56ch]">
          Dedicated bilingual practice pages for Reasoning, Mathematics, English, Hindi (व्याकरण, समास, संधि, विलोम, पर्यायवाची, मुहावरे), General Knowledge, Computer Awareness, Placement &amp; Academic Sciences.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {subjects.map((subj) => {
          const subjTopics = topics.filter((t) => t.subject_id === subj.id);
          return (
            <article key={subj.id} className="bloom-card-white rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-medium">{subj.name_en}</h2>
                    <p className="text-xs text-[var(--ink-muted)]">{subj.name_hi}</p>
                  </div>
                  <BookOpen className="w-5 h-5 text-[var(--accent-indigo)] shrink-0" aria-hidden="true" />
                </div>
                <p className="text-sm text-[var(--ink-secondary)]">{subj.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {subjTopics.map((t) => (
                    <Link
                      key={t.id}
                      href={`/exams?subject=${subj.slug}&topic=${t.slug}`}
                      className="px-2.5 py-1 rounded-full bg-[var(--surface-page)] border border-[var(--border-subtle)] text-xs hover:border-[var(--accent-indigo)]"
                    >
                      {t.name_en}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--ink-muted)]">
                  {subjTopics.length} topics • {subj.test_count} tests
                </span>
                <Link
                  href={`/subjects/${subj.slug}`}
                  className="text-xs font-semibold text-[var(--accent-indigo)] inline-flex items-center gap-1 hover:underline"
                >
                  Open Subject <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
