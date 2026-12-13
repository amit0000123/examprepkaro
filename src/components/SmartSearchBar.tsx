"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, BookOpen, FileCheck2, Layers } from "lucide-react";

interface SearchResult {
  exams: Array<{ id: string; slug: string; name_en: string; name_hi: string; code: string }>;
  subjects: Array<{ id: string; slug: string; name_en: string; name_hi: string }>;
  topics: Array<{ id: string; slug: string; name_en: string; subject_slug: string; subject_name: string }>;
  tests: Array<{ id: string; slug: string; title_en: string; test_type: string; duration_minutes: number }>;
}

export function SmartSearchBar({ placeholder }: { placeholder: string }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
      if (res.ok) {
        const data = (await res.json()) as SearchResult;
        setResults(data);
        setOpen(true);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    router.push(`/exams?q=${encodeURIComponent(query.trim())}`);
  }

  const hasMatches =
    results &&
    (results.exams.length > 0 ||
      results.subjects.length > 0 ||
      results.topics.length > 0 ||
      results.tests.length > 0);

  return (
    <div ref={containerRef} className="relative w-full max-w-[36rem] mx-auto">
      <search>
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <label htmlFor="global-exam-search" className="visually-hidden">
            Search examinations, subjects, topics, and mock tests
          </label>
          <Search
            className="w-4 h-4 text-[var(--ink-muted)] absolute left-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="global-exam-search"
            type="search"
            value={query}
            onFocus={() => results && setOpen(true)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full h-12 pl-11 pr-28 rounded-full bg-[var(--surface-card)]/95 text-sm text-[var(--ink-primary)] border border-[var(--border-subtle)] shadow-sm placeholder:text-[var(--ink-muted)]"
          />
          <button
            type="submit"
            className="absolute right-1.5 h-9 px-4 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>
      </search>

      {open && results && (
        <div
          role="region"
          aria-label="Search suggestions"
          className="absolute z-40 left-0 right-0 mt-2 rounded-2xl bloom-card-white p-3 text-left max-h-[24rem] overflow-y-auto"
        >
          {!hasMatches ? (
            <div className="p-4 text-center text-sm text-[var(--ink-muted)]">
              No direct match for &ldquo;{query}&rdquo;. Try <strong>SSC CGL</strong>, <strong>Reasoning</strong>, <strong>समास</strong>, or <strong>NEET</strong>.
            </div>
          ) : (
            <div className="space-y-3">
              {results.exams.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Examinations
                  </p>
                  <ul className="space-y-1">
                    {results.exams.map((ex) => (
                      <li key={ex.id}>
                        <Link
                          href={`/exams/${ex.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[var(--surface-lavender-soft)]"
                        >
                          <span className="inline-flex items-center gap-2 font-medium">
                            <Layers className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" />
                            {ex.name_en} <span className="text-xs text-[var(--ink-muted)]">({ex.code})</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.topics.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Topics
                  </p>
                  <ul className="space-y-1">
                    {results.topics.map((top) => (
                      <li key={top.id}>
                        <Link
                          href={`/exams?topic=${top.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[var(--surface-lavender-soft)]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <BookOpen className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" />
                            <span>{top.name_en}</span>
                            <span className="text-xs text-[var(--ink-muted)]">in {top.subject_name}</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.tests.length > 0 && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Mock Tests
                  </p>
                  <ul className="space-y-1">
                    {results.tests.map((t) => (
                      <li key={t.id}>
                        <Link
                          href={`/tests/${t.id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[var(--surface-lavender-soft)]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <FileCheck2 className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" />
                            <span className="line-clamp-1">{t.title_en}</span>
                          </span>
                          <span className="text-xs text-[var(--ink-muted)] shrink-0 ml-2">{t.duration_minutes}m</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
