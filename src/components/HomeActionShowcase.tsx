"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, BarChart3, ShieldCheck } from "lucide-react";

const PILLARS = [
  {
    id: "engine",
    tabLabel: "01 · CBT Exam Interface",
    title: "Real Exam-Hall CBT Engine",
    body: "Practice with a complete Question Palette, Mark for Review, Clear Response, numerical keypad, passage split-view, sectional timers, and auto-submit on countdown expiry.",
    href: "/tests/test-ssc-cgl-full-1",
    cta: "Launch Sample CBT",
    badge: "CBT Engine"
  },
  {
    id: "ai",
    tabLabel: "02 · AI Weak-Area Coach",
    title: "Chapter & Topic-Level Mastery",
    body: "Generate adaptive topic drills by difficulty, inspect step-by-step explanations, and follow a personalized 7-day study schedule built from your real accuracy history.",
    href: "/ai-studio",
    cta: "Open AI Studio",
    badge: "AI Coach"
  },
  {
    id: "ranks",
    tabLabel: "03 · Fair Leaderboards",
    title: "All-India Ranks & Milestones",
    body: "Compete across Daily, Weekly, Monthly, and Grand Mock Tests with fair attempt filtering and reliable percentile calculation.",
    href: "/leaderboard",
    cta: "View Leaderboard",
    badge: "Rankings"
  },
  {
    id: "admin",
    tabLabel: "04 · Admin Content Studio",
    title: "Manage 1,300+ Mock Tests",
    body: "Role-based Admin, Editor & Teacher console to add dynamic exams, configure negative marking, bulk-import CSV questions with deduplication, and review AI drafts.",
    href: "/admin",
    cta: "Open Admin Studio",
    badge: "Admin Studio"
  }
];

export function HomeActionShowcase({
  eyebrow,
  heading,
  body
}: {
  eyebrow: string;
  heading: string;
  body: string;
}) {
  const [activeId, setActiveId] = useState("engine");
  const current = PILLARS.find((p) => p.id === activeId) || PILLARS[0];

  return (
    <section className="mx-auto max-w-[72rem] px-4 sm:px-8 py-10" aria-labelledby="pillars-heading">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)] mb-1.5">
              {eyebrow}
            </p>
            <h2 id="pillars-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
              {heading}
            </h2>
          </div>
          <p className="text-[var(--ink-secondary)] text-sm">{body}</p>

          <div role="tablist" aria-label="Platform capabilities" className="flex flex-col gap-2 pt-1">
            {PILLARS.map((pillar) => {
              const selected = pillar.id === activeId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(pillar.id)}
                  className={`relative text-left px-4 py-3 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    selected
                      ? "bg-[var(--surface-card)] border-[var(--accent-indigo)] text-[var(--ink-primary)] font-semibold shadow-sm pl-5"
                      : "border-[var(--border-subtle)] bg-[var(--surface-card)]/70 text-[var(--ink-secondary)] hover:bg-[var(--surface-card)]"
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-2 top-2.5 bottom-2.5 w-1 rounded-full bg-[var(--accent-indigo)]"
                    />
                  )}
                  {pillar.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <article className="bloom-card-white rounded-[22px] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[var(--surface-lavender)] text-[var(--accent-indigo)] text-xs font-semibold uppercase">
                {current.badge}
              </span>
              <span className="text-xs text-[var(--ink-muted)] inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#22c55e]" aria-hidden="true" /> Ready to test
              </span>
            </div>

            <h3 className="text-2xl font-bold tracking-tight">{current.title}</h3>
            <p className="text-[var(--ink-secondary)] text-sm leading-relaxed">{current.body}</p>

            <div className="rounded-xl bg-[var(--surface-lavender-soft)] border border-[var(--border-subtle)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" /> Live Timer &amp; Palette Preview
                </span>
                <span className="font-mono font-bold text-[var(--accent-indigo)]">29:45</span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-white">
                <span className="w-8 h-8 rounded-lg bg-[#5cb85c] grid place-items-center">1</span>
                <span className="w-8 h-8 rounded-lg bg-[#5cb85c] grid place-items-center">2</span>
                <span className="w-8 h-8 rounded-full bg-[#337ab7] grid place-items-center">3</span>
                <span className="w-8 h-8 rounded-full bg-[#f0ad4e] grid place-items-center">4</span>
                <span className="w-8 h-8 rounded-lg bg-[#dc3545] grid place-items-center">5</span>
                <span className="w-8 h-8 rounded-lg bg-[var(--surface-card)] text-[var(--ink-primary)] border border-[var(--border-strong)] grid place-items-center">6</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" aria-hidden="true" /> Save &amp; Next / Mark Review
                </span>
                <span className="inline-flex items-center gap-1">
                  <BarChart3 className="w-3.5 h-3.5 text-[#f39129]" aria-hidden="true" /> Topic-Wise Analytics
                </span>
              </div>
            </div>

            <Link
              href={current.href}
              className="inline-flex h-10 px-6 rounded-xl bloom-pill-btn text-xs font-semibold items-center gap-2"
            >
              <span>{current.cta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
