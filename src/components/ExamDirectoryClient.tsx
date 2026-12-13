"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Flame, Lock, Search, Sparkles, SlidersHorizontal, ChevronDown, ChevronRight } from "lucide-react";
import type { CategoryRecord, ExaminationRecord, MockTestRecord, SubjectRecord, TopicRecord } from "@/lib/types";

interface Props {
  categories: CategoryRecord[];
  exams: ExaminationRecord[];
  subjects: SubjectRecord[];
  topics: TopicRecord[];
  initialData: {
    items: MockTestRecord[];
    total: number;
    page: number;
    totalPages: number;
  };
}

const TEST_TYPES = [
  { value: "all", label: "All Formats" },
  { value: "full_length", label: "Full-Length Mock" },
  { value: "topic_wise", label: "Topic-Wise Test" },
  { value: "chapter_wise", label: "Chapter-Wise Test" },
  { value: "daily_quiz", label: "Daily Quiz" },
  { value: "pyq_practice", label: "Pattern / PYQ Set" },
  { value: "live", label: "Live Test" },
  { value: "weekly", label: "Weekly Test" },
  { value: "grand_mock", label: "Grand Mock Test" },
  { value: "speed_test", label: "Speed Test" },
  { value: "ai_generated", label: "AI-Generated" },
  { value: "current_affairs", label: "Current Affairs" }
];

export function ExamDirectoryClient({ categories, exams, subjects, topics, initialData }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [exam, setExam] = useState(searchParams.get("exam") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [topic, setTopic] = useState(searchParams.get("topic") || "");
  const [testType, setTestType] = useState(searchParams.get("testType") || "all");
  const [difficulty, setDifficulty] = useState(searchParams.get("difficulty") || "all");
  const [access, setAccess] = useState(searchParams.get("access") || "all");
  const [duration, setDuration] = useState(searchParams.get("duration") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "featured");
  const [page, setPage] = useState(Number(searchParams.get("page") || "1"));

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string>("Government Exams");

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "");
    setExam(searchParams.get("exam") || "");
    setSubject(searchParams.get("subject") || "");
    setTopic(searchParams.get("topic") || "");
    setTestType(searchParams.get("testType") || "all");
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (category) sp.set("category", category);
      if (exam) sp.set("exam", exam);
      if (subject) sp.set("subject", subject);
      if (topic) sp.set("topic", topic);
      if (testType !== "all") sp.set("testType", testType);
      if (difficulty !== "all") sp.set("difficulty", difficulty);
      if (access !== "all") sp.set("access", access);
      if (duration !== "all") sp.set("duration", duration);
      if (sort !== "featured") sp.set("sort", sort);
      sp.set("page", String(page));

      try {
        const res = await fetch(`/api/tests?${sp.toString()}`, { signal: controller.signal });
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [q, category, exam, subject, topic, testType, difficulty, access, duration, sort, page]);

  function resetAll() {
    setQ("");
    setCategory("");
    setExam("");
    setSubject("");
    setTopic("");
    setTestType("all");
    setDifficulty("all");
    setAccess("all");
    setDuration("all");
    setSort("featured");
    setPage(1);
    router.replace("/exams");
  }

  const groups = Array.from(new Set(categories.map((c) => c.group_name)));
  const visibleExams = category ? exams.filter((e) => e.category_slug === category) : exams;
  const visibleTopics = subject
    ? topics.filter((t) => {
        const subjObj = subjects.find((s) => s.slug === subject || s.id === subject);
        return subjObj ? t.subject_id === subjObj.id : true;
      })
    : topics;

  return (
    <div className="mx-auto max-w-[74rem] px-4 sm:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bloom-card-lavender rounded-[24px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-[42rem]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
            Scalable Examination Hierarchy
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
            All Examinations &amp; 1,050+ Mock Tests
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Browse Government, SSC, Banking, Railway, Teaching, Defence, UPSC, State PSC, Computer, Aptitude, Placement, Language, School &amp; JEE/NEET/GATE test series.
          </p>
        </div>
        <div className="w-full lg:w-[22rem]">
          <label htmlFor="dir-search" className="visually-hidden">Search exams or mock tests</label>
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-3.5" aria-hidden="true" />
            <input
              id="dir-search"
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by exam, topic, keyword..."
              className="w-full h-11 pl-10 pr-4 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-sm"
            />
          </div>
        </div>
      </div>

      {/* Main Split: Expandable Hierarchy Sidebar + Paginated Test Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside className="lg:col-span-4 space-y-4">
          <div className="bloom-card-white rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
                Exam Directory
              </h2>
              {(category || exam || subject || topic || q || testType !== "all") && (
                <button type="button" onClick={resetAll} className="text-xs font-semibold text-[var(--accent-indigo)] cursor-pointer hover:underline">
                  Reset
                </button>
              )}
            </div>

            <div className="space-y-2">
              {groups.map((grp) => {
                const isOpen = expandedGroup === grp;
                const grpCats = categories.filter((c) => c.group_name === grp);
                return (
                  <div key={grp} className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedGroup(isOpen ? "" : grp)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold bg-[var(--surface-page)] cursor-pointer"
                    >
                      <span>{grp}</span>
                      {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    {isOpen && (
                      <div className="p-2 space-y-1 bg-[var(--surface-card)]">
                        {grpCats.map((c) => {
                          const active = category === c.slug;
                          const catExams = exams.filter((e) => e.category_id === c.id);
                          return (
                            <div key={c.id} className="space-y-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setCategory(active ? "" : c.slug);
                                  setExam("");
                                  setPage(1);
                                }}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                                  active
                                    ? "bg-[var(--surface-lavender)] text-[var(--ink-primary)] font-semibold"
                                    : "hover:bg-[var(--surface-page)] text-[var(--ink-secondary)]"
                                }`}
                              >
                                <span>{c.name_en}</span>
                                <span className="text-[11px] opacity-75">{c.exam_count}</span>
                              </button>
                              {active && (
                                <div className="pl-3 flex flex-wrap gap-1 py-1">
                                  {catExams.map((ex) => (
                                    <Link
                                      key={ex.id}
                                      href={`/exams/${ex.slug}`}
                                      className="px-2 py-1 rounded-md text-[11px] bg-[var(--surface-page)] border border-[var(--border-subtle)] hover:border-[var(--accent-indigo)]"
                                    >
                                      {ex.name_en}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        <div className="lg:col-span-8 space-y-5">
          {/* Multi-Facet Filter Bar */}
          <div className="bloom-card-white rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            <div>
              <label htmlFor="f-exam" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Exam</label>
              <select
                id="f-exam"
                value={exam}
                onChange={(e) => {
                  setExam(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                <option value="">All Exams ({visibleExams.length})</option>
                {visibleExams.map((ex) => (
                  <option key={ex.id} value={ex.slug}>{ex.name_en}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-subject" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Subject</label>
              <select
                id="f-subject"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setTopic("");
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.slug}>{s.name_en}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-topic" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Topic</label>
              <select
                id="f-topic"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                <option value="">All Topics</option>
                {visibleTopics.map((t) => (
                  <option key={t.id} value={t.slug}>{t.name_en}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-type" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Test Mode</label>
              <select
                id="f-type"
                value={testType}
                onChange={(e) => {
                  setTestType(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                {TEST_TYPES.map((tt) => (
                  <option key={tt.value} value={tt.value}>{tt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-diff" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Difficulty</label>
              <select
                id="f-diff"
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                <option value="all">All Levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-access" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Access</label>
              <select
                id="f-access"
                value={access}
                onChange={(e) => {
                  setAccess(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                <option value="all">Free &amp; Premium</option>
                <option value="free">Free Only</option>
                <option value="premium">Premium Only</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-duration" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Duration</label>
              <select
                id="f-duration"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                <option value="all">Any Duration</option>
                <option value="short">Quick (&le; 15m)</option>
                <option value="medium">Standard (16–30m)</option>
                <option value="long">Marathon (&gt; 30m)</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-sort" className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">Sort By</label>
              <select
                id="f-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs"
              >
                <option value="featured">Featured &amp; Live</option>
                <option value="recent">Recently Added</option>
                <option value="duration_asc">Shortest First</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] px-1">
            <span>
              Showing <strong>{data.items.length}</strong> of <strong>{data.total.toLocaleString()}</strong> mock tests
            </span>
            {loading && <span>Updating catalog...</span>}
          </div>

          {data.items.length === 0 ? (
            <div className="bloom-card-white rounded-2xl p-10 text-center space-y-3">
              <p className="text-base font-medium">No mock tests match your active filters.</p>
              <p className="text-xs text-[var(--ink-muted)]">Try clearing one or more filters or generate an AI custom test for this topic.</p>
              <div className="flex justify-center gap-3 pt-2">
                <button type="button" onClick={resetAll} className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer">
                  Reset Filters
                </button>
                <Link href="/ai-studio" className="h-9 px-5 rounded-full border border-[var(--border-strong)] text-xs font-semibold inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Generate AI Test
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.items.map((t) => (
                <article key={t.id} className="bloom-card-white rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-lavender-soft)] font-semibold uppercase">
                        {t.test_type.replace("_", " ")}
                      </span>
                      <div className="flex items-center gap-2">
                        {t.is_live === 1 && (
                          <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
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
                      {t.exam_name_en || t.subject_name_en || "General"} • {t.total_questions} Questions • {t.total_marks} Marks • <span className="capitalize">{t.difficulty}</span>
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {t.duration_minutes} min
                    </span>
                    <Link
                      href={`/tests/${t.id}`}
                      className="h-8 px-4 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center"
                    >
                      Open Test
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <nav aria-label="Test catalog pagination" className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-9 px-4 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs text-[var(--ink-muted)]">
                Page {data.page} of {data.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                className="h-9 px-4 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
