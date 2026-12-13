"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Calendar, MessageSquare, ArrowRight, ShieldAlert } from "lucide-react";
import type { SubjectRecord, TopicRecord } from "@/lib/types";

export function AiStudioClient({
  subjects,
  topics,
  isSignedIn
}: {
  subjects: SubjectRecord[];
  topics: TopicRecord[];
  isSignedIn: boolean;
}) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || "sub-math");
  const [topicId, setTopicId] = useState("");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [count, setCount] = useState(5);
  const [genLoading, setGenLoading] = useState(false);
  const [createdTest, setCreatedTest] = useState<{ testId: string; count: number } | null>(null);

  const [planLoading, setPlanLoading] = useState(false);
  const [studyPlan, setStudyPlan] = useState<{
    weakTopics: Array<{ topic: string; subject: string; accuracy: number }>;
    plan: Array<{ day: string; focus: string; task: string }>;
  } | null>(null);

  const [prompt, setPrompt] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "ai"; text: string }>>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredTopics = topics.filter((t) => t.subject_id === subjectId);

  async function handleGenerateTest(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setGenLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "generate_test",
          subjectId,
          topicId: topicId || filteredTopics[0]?.id,
          difficulty,
          count
        })
      });
      const data = (await res.json()) as { testId?: string; count?: number; error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in required to generate AI practice sets.");
        return;
      }
      setCreatedTest({ testId: data.testId!, count: data.count! });
    } finally {
      setGenLoading(false);
    }
  }

  async function handleGeneratePlan() {
    setError("");
    setPlanLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "study_plan" })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in required to analyze performance.");
        return;
      }
      setStudyPlan(data);
    } finally {
      setPlanLoading(false);
    }
  }

  async function handleAskAssistant(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    const q = prompt.trim();
    setPrompt("");
    setChatHistory((prev) => [...prev, { role: "user", text: q }]);
    setChatLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "assistant", prompt: q })
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      setChatHistory((prev) => [
        ...prev,
        { role: "ai", text: res.ok ? data.reply! : data.error || "Sign in to chat with AI Study Assistant." }
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8 space-y-8">
      <header className="bloom-card-lavender rounded-[24px] p-7 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>AI Learning &amp; Adaptive Studio</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
          Adaptive Tests, Weak-Topic Plans &amp; Study Assistant
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] max-w-[58ch]">
          Generate targeted adaptive mock tests and personalized 7-day revision schedules based on your attempt history.
        </p>
        <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--surface-card)]/90 border border-[var(--border-subtle)] px-3.5 py-2 text-xs text-[var(--ink-secondary)]">
          <ShieldAlert className="w-4 h-4 text-[var(--accent-indigo)] shrink-0" aria-hidden="true" />
          <span>
            Integrity Guarantee: AI-generated questions are tagged <strong>AI Practice</strong> and queued for Admin validation—never falsely labeled as official Previous-Year Questions (PYQs).
          </span>
        </div>
      </header>

      {!isSignedIn && (
        <div className="bloom-card-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[var(--ink-secondary)]">
            Sign in (or use 1-click Demo Login) to generate custom AI tests and save personalized study plans.
          </p>
          <Link href="/auth" className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center">
            Sign In / Demo
          </Link>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-4 text-sm text-rose-700 dark:text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* AI Mock Test Generator */}
        <section className="lg:col-span-6 bloom-card-white rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
            AI Mock Test Generator
          </h2>
          <form onSubmit={handleGenerateTest} className="space-y-4">
            <div>
              <label htmlFor="ai-subj" className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">Subject</label>
              <select
                id="ai-subj"
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setTopicId("");
                }}
                className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name_en}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ai-topic" className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">Topic</label>
              <select
                id="ai-topic"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm"
              >
                {filteredTopics.map((t) => (
                  <option key={t.id} value={t.id}>{t.name_en}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-diff" className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">Difficulty</label>
                <select
                  id="ai-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm"
                >
                  <option value="easy">Easy (Foundation)</option>
                  <option value="medium">Medium (Exam Level)</option>
                  <option value="hard">Hard (Rank Booster)</option>
                </select>
              </div>
              <div>
                <label htmlFor="ai-count" className="block text-xs font-semibold text-[var(--ink-muted)] mb-1">Questions</label>
                <input
                  id="ai-count"
                  type="number"
                  min={3}
                  max={10}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={genLoading}
              className="w-full h-10 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {genLoading ? "Generating Adaptive Mock..." : "Generate Custom Practice Test"}
            </button>
          </form>

          {createdTest && (
            <div className="rounded-xl bg-[var(--surface-lavender-soft)] p-4 flex items-center justify-between gap-3">
              <div className="text-xs">
                <strong className="block text-sm">Adaptive Mock Ready ({createdTest.count} Qs)</strong>
                <span className="text-[var(--ink-secondary)]">Also queued in Admin Review Queue for validation.</span>
              </div>
              <Link
                href={`/tests/${createdTest.testId}`}
                className="h-8 px-4 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center gap-1 shrink-0"
              >
                Start <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        {/* AI Performance Analysis & 7-Day Study Plan */}
        <section className="lg:col-span-6 bloom-card-white rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Weak-Topic Analysis &amp; 7-Day Plan
            </h2>
            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={planLoading}
              className="h-8 px-4 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {planLoading ? "Analyzing..." : "Analyze & Build Plan"}
            </button>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            Inspects your historical accuracy per topic in SQLite to build a targeted smart revision schedule.
          </p>

          {studyPlan ? (
            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap gap-2">
                {studyPlan.weakTopics.map((wt) => (
                  <span key={wt.topic} className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 text-xs font-semibold">
                    {wt.topic}: {wt.accuracy}%
                  </span>
                ))}
              </div>
              <div className="space-y-2.5">
                {studyPlan.plan.map((item) => (
                  <div key={item.day} className="rounded-xl bg-[var(--surface-page)] p-3 text-xs space-y-0.5">
                    <div className="font-semibold text-[var(--accent-indigo)]">
                      {item.day} — {item.focus}
                    </div>
                    <p className="text-[var(--ink-secondary)]">{item.task}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-6 text-center text-xs text-[var(--ink-muted)]">
              Click &ldquo;Analyze &amp; Build Plan&rdquo; to generate your personalized weekly roadmap.
            </div>
          )}
        </section>
      </div>

      {/* AI Study Assistant */}
      <section className="bloom-card-white rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-medium flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
          AI Study Assistant
        </h2>
        <div className="space-y-2.5 max-h-64 overflow-y-auto">
          {chatHistory.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              Ask about negative marking strategy, Hindi Vyakaran revision, or SSC/Banking/JEE preparation schedules.
            </p>
          ) : (
            chatHistory.map((msg, i) => (
              <div
                key={i}
                className={`rounded-xl p-3 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--surface-lavender-soft)] ml-8"
                    : "bg-[var(--surface-page)] mr-8"
                }`}
              >
                <strong className="block mb-0.5">{msg.role === "user" ? "You" : "ExamBloom AI"}</strong>
                {msg.text}
              </div>
            ))
          )}
        </div>
        <form onSubmit={handleAskAssistant} className="flex gap-2">
          <label htmlFor="ai-chat-input" className="visually-hidden">Ask AI Study Assistant</label>
          <input
            id="ai-chat-input"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., How do I reduce negative marking in SSC CGL?"
            className="flex-1 h-10 px-4 rounded-full border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm"
          />
          <button
            type="submit"
            disabled={chatLoading}
            className="h-10 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {chatLoading ? "Thinking..." : "Ask"}
          </button>
        </form>
      </section>
    </div>
  );
}
