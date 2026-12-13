import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, Check, Clock, Flame } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getCopy } from "@/lib/i18n";
import { getPlatformStats, listCategoriesWithExams, queryMockTests } from "@/lib/queries";
import { SmartSearchBar } from "@/components/SmartSearchBar";
import { HomeActionShowcase } from "@/components/HomeActionShowcase";
import { BrandLogo } from "@/components/AppShell";
import { AuthSplitCard } from "@/components/AuthSplitCard";
import type { Language } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  const lang: Language =
    cookieStore.get("exambloom_lang")?.value === "hi" || user?.languagePref === "hi" ? "hi" : "en";
  const copy = getCopy(lang);

  const stats = getPlatformStats();
  const { categories } = listCategoriesWithExams();
  const featuredTests = queryMockTests({ limit: 6, sort: "featured" }).items;

  return (
    <div className="pb-12">
      {/* Exact Uploaded ExamPrepKaro Split Template Hero */}
      <section className="mx-auto max-w-[72rem] px-4 sm:px-8 pt-8 sm:pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Brand + Bold Coach Headline + 3 Checkmarks + Search */}
          <div className="lg:col-span-7 space-y-5">
            <BrandLogo size="lg" />

            <h1 className="text-3xl sm:text-[2.75rem] font-bold tracking-tight leading-[1.14] text-[var(--ink-primary)]">
              {lang === "hi" ? (
                <>
                  मॉक टेस्ट और परफॉर्मेंस
                  <br />
                  रिव्यू कोच।
                </>
              ) : (
                <>
                  Mock test and
                  <br />
                  performance review coach.
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base text-[var(--ink-secondary)] max-w-[46ch] leading-relaxed">
              {lang === "hi"
                ? "असली परीक्षा हॉल जैसे इंटरफ़ेस में पेपर हल करें और जानें कि आपका अगला घंटा सबसे अधिक अंक कहाँ दिलाएगा।"
                : "Sit the real paper in the real interface, then find out exactly where your next hour of study returns the most marks."}
            </p>

            <ul className="space-y-2.5 text-sm text-[var(--ink-secondary)]">
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#22c55e] shrink-0 stroke-[2.5]" aria-hidden="true" />
                <span>{stats.tests.toLocaleString()}+ mock tests across {stats.exams} exams, in the CBT interface</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#22c55e] shrink-0 stroke-[2.5]" aria-hidden="true" />
                <span>Chapter-level &amp; topic-wise mastery across every mock you take</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#22c55e] shrink-0 stroke-[2.5]" aria-hidden="true" />
                <span>Bilingual English &amp; हिन्दी engine with AI weak-area study plans</span>
              </li>
            </ul>

            <div className="pt-1 max-w-[34rem]">
              <SmartSearchBar placeholder={copy.hero.searchPlaceholder} />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/exams"
                className="h-10 px-6 rounded-xl bloom-pill-btn text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>{copy.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tests/test-ssc-cgl-full-1"
                className="h-10 px-5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold inline-flex items-center hover:border-[var(--accent-indigo)]"
              >
                {copy.hero.ctaSecondary}
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                <span aria-hidden="true">🇮🇳</span> Made in India, for India
              </span>
            </div>
          </div>

          {/* Right Column: Floating White Auth / Session Card */}
          <div className="lg:col-span-5">
            <AuthSplitCard showDemoWhenSignedIn />
          </div>
        </div>
      </section>

      {/* Clean Searchable Exam Categories */}
      <section className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)] mb-1">
              Complete Examination Directory
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Browse {stats.categories} Streams &amp; {stats.exams} Exams
            </h2>
          </div>
          <Link href="/exams" className="text-xs sm:text-sm font-semibold text-[var(--accent-indigo)] hover:underline inline-flex items-center gap-1">
            Explore all {stats.exams} exams <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              href={`/exams?category=${cat.slug}`}
              className="bloom-card-white rounded-2xl p-5 hover:border-[var(--accent-indigo)] transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#f39129]">
                  {cat.group_name}
                </span>
                <h3 className="font-semibold text-base mt-1">{lang === "hi" ? cat.name_hi : cat.name_en}</h3>
                <p className="text-xs text-[var(--ink-secondary)] mt-1 line-clamp-2">{cat.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] pt-2 border-t border-[var(--border-subtle)]">
                <span>{cat.exam_count} exams</span>
                <span className="font-semibold text-[var(--ink-primary)]">{cat.test_count} tests</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Platform Showcase */}
      <HomeActionShowcase
        eyebrow={copy.actions.eyebrow}
        heading={copy.actions.heading}
        body={copy.actions.body}
      />

      {/* Live & Featured Mock Tests */}
      <section className="mx-auto max-w-[72rem] px-4 sm:px-8 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#f39129] mb-1">
              Ready to Attempt
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Live &amp; Featured Mock Tests
            </h2>
          </div>
          <Link href="/exams" className="text-xs sm:text-sm font-semibold text-[var(--accent-indigo)] hover:underline inline-flex items-center gap-1">
            Browse all {stats.tests.toLocaleString()}+ tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredTests.map((t) => (
            <article key={t.id} className="bloom-card-white rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-lavender-soft)] text-[var(--accent-indigo)] font-semibold uppercase text-[11px]">
                    {t.test_type.replace("_", " ")}
                  </span>
                  {t.is_live === 1 ? (
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                      <Flame className="w-3.5 h-3.5" aria-hidden="true" /> Live
                    </span>
                  ) : (
                    <span className="text-[var(--ink-muted)] capitalize">{t.difficulty}</span>
                  )}
                </div>
                <h3 className="font-semibold text-base leading-snug">
                  {lang === "hi" ? t.title_hi : t.title_en}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {t.exam_name_en || t.subject_name_en || "General Practice"} • {t.total_questions} Qs • {t.total_marks} Marks
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {t.duration_minutes} mins
                </span>
                <Link
                  href={`/tests/${t.id}`}
                  className="h-8 px-4 rounded-xl bloom-pill-btn text-xs font-semibold inline-flex items-center"
                >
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
