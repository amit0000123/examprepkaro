"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, PlusCircle, Upload, ShieldCheck, Megaphone } from "lucide-react";
import type { CategoryRecord, ExaminationRecord, SubjectRecord, TopicRecord } from "@/lib/types";

interface AdminProps {
  role: string;
  stats: { users: number; tests: number; questions: number; pendingAi: number; attempts: number };
  categories: CategoryRecord[];
  exams: ExaminationRecord[];
  subjects: SubjectRecord[];
  topics: TopicRecord[];
  pendingQuestions: Array<{
    id: string;
    question_text_en: string;
    explanation_en: string;
    difficulty: string;
    subject_name: string | null;
    topic_name: string | null;
  }>;
  students: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    points: number;
    subscription_plan: string;
  }>;
  announcements: Array<{ id: string; title_en: string; body_en: string; tag: string }>;
  coupons: Array<{ code: string; discount_pct: number; used_count: number }>;
}

export function AdminStudioClient(props: AdminProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "exams" | "questions" | "ai" | "ops">("overview");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Create Exam state
  const [examName, setExamName] = useState("");
  const [examCode, setExamCode] = useState("");
  const [examCatId, setExamCatId] = useState(props.categories[0]?.id || "cat-ssc");
  const [examBody, setExamBody] = useState("");

  // Create Test state
  const [testTitle, setTestTitle] = useState("");
  const [testExamId, setTestExamId] = useState(props.exams[0]?.id || "");
  const [testSubjectId, setTestSubjectId] = useState(props.subjects[0]?.id || "sub-reasoning");
  const [testDuration, setTestDuration] = useState(20);
  const [testMarksQ, setTestMarksQ] = useState(2);
  const [testNegMarks, setTestNegMarks] = useState(0.5);
  const [testIsLive, setTestIsLive] = useState(false);

  // Add Single Question state
  const [qText, setQText] = useState("");
  const [qSubj, setQSubj] = useState(props.subjects[0]?.id || "sub-gk");
  const [qTopic, setQTopic] = useState(props.topics[0]?.id || "top-polity");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctOpt, setCorrectOpt] = useState("a");
  const [qExp, setQExp] = useState("");

  // Bulk CSV Import state
  const [csvText, setCsvText] = useState(
    "What is the capital of India?|Mumbai|New Delhi|Kolkata|Chennai|b|New Delhi is the capital of India.|sub-gk|top-geography|easy"
  );

  // Announcement & Coupon state
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponPct, setCouponPct] = useState(25);

  const [pendingList, setPendingList] = useState(props.pendingQuestions);

  async function postAdmin(payload: Record<string, unknown>, successMsg: string) {
    setError("");
    setNotice("");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Action failed.");
      return false;
    }
    setNotice(successMsg);
    router.refresh();
    return true;
  }

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    const ok = await postAdmin(
      { action: "create_exam", nameEn: examName, code: examCode, categoryId: examCatId, conductingBody: examBody },
      `Examination "${examName}" added to directory.`
    );
    if (ok) {
      setExamName("");
      setExamCode("");
      setExamBody("");
    }
  }

  async function handleCreateTest(e: React.FormEvent) {
    e.preventDefault();
    const ok = await postAdmin(
      {
        action: "create_test",
        titleEn: testTitle,
        examId: testExamId,
        subjectId: testSubjectId,
        durationMinutes: testDuration,
        marksPerQuestion: testMarksQ,
        negativeMarks: testNegMarks,
        isLive: testIsLive
      },
      `Mock test "${testTitle}" created and published.`
    );
    if (ok) setTestTitle("");
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "single",
        question: {
          subjectId: qSubj,
          topicId: qTopic,
          questionType: "mcq_single",
          difficulty: "medium",
          questionTextEn: qText,
          options: [
            { id: "a", text_en: optA },
            { id: "b", text_en: optB },
            { id: "c", text_en: optC },
            { id: "d", text_en: optD }
          ],
          correctAnswer: correctOpt,
          explanationEn: qExp
        }
      })
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Could not add question.");
      return;
    }
    setNotice("Question added to Question Bank (deduplication verified).");
    setQText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setQExp("");
    router.refresh();
  }

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "bulk_csv", csvText })
    });
    const data = (await res.json()) as { inserted?: number; duplicates?: number; error?: string };
    if (!res.ok) {
      setError(data.error || "Bulk import failed.");
      return;
    }
    setNotice(`Bulk import complete: ${data.inserted} added, ${data.duplicates} duplicate(s) skipped.`);
    router.refresh();
  }

  async function handleAiReview(questionId: string, decision: "approved" | "rejected") {
    const res = await fetch("/api/admin/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, decision })
    });
    if (res.ok) {
      setPendingList((prev) => prev.filter((q) => q.id !== questionId));
      setNotice(`AI draft question marked ${decision}.`);
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-[74rem] px-4 sm:px-8 py-8 space-y-8">
      <header className="bloom-card-lavender rounded-[24px] p-7 sm:p-9 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" /> Role: {props.role.toUpperCase()}
            </p>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight mt-1">
              Admin &amp; Question Bank Studio
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { k: "overview", label: "Overview & Users" },
              { k: "exams", label: "Exams & Mock Tests" },
              { k: "questions", label: "Question Bank & CSV" },
              { k: "ai", label: `AI Review (${pendingList.length})` },
              { k: "ops", label: "Announcements & Coupons" }
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                onClick={() => setTab(item.k as typeof tab)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                  tab === item.k
                    ? "bloom-pill-btn"
                    : "bg-[var(--surface-card)] border border-[var(--border-subtle)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-2xl bg-[var(--surface-card)] p-3.5">
            <span className="text-[11px] text-[var(--ink-muted)] block">Users</span>
            <strong className="text-xl font-semibold">{props.stats.users}</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-3.5">
            <span className="text-[11px] text-[var(--ink-muted)] block">Mock Tests</span>
            <strong className="text-xl font-semibold">{props.stats.tests.toLocaleString()}</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-3.5">
            <span className="text-[11px] text-[var(--ink-muted)] block">Questions</span>
            <strong className="text-xl font-semibold">{props.stats.questions}</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-3.5">
            <span className="text-[11px] text-[var(--ink-muted)] block">AI Pending Review</span>
            <strong className="text-xl font-semibold">{pendingList.length}</strong>
          </div>
          <div className="rounded-2xl bg-[var(--surface-card)] p-3.5">
            <span className="text-[11px] text-[var(--ink-muted)] block">Submitted Attempts</span>
            <strong className="text-xl font-semibold">{props.stats.attempts}</strong>
          </div>
        </div>
      </header>

      {notice && (
        <div role="status" className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 p-3.5 text-sm text-emerald-800 dark:text-emerald-200">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 p-3.5 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      {tab === "overview" && (
        <section className="bloom-card-white rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-medium">Registered Students &amp; Staff Accounts</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[34rem]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)] uppercase">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 px-3">Email</th>
                  <th className="py-2 px-3">Role</th>
                  <th className="py-2 px-3">Plan</th>
                  <th className="py-2 pl-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody>
                {props.students.map((s) => (
                  <tr key={s.id} className="border-b border-[var(--border-subtle)] last:border-0">
                    <td className="py-2.5 pr-3 font-medium">{s.name}</td>
                    <td className="py-2.5 px-3 text-[var(--ink-secondary)]">{s.email}</td>
                    <td className="py-2.5 px-3 uppercase font-semibold">{s.role}</td>
                    <td className="py-2.5 px-3 uppercase">{s.subscription_plan}</td>
                    <td className="py-2.5 pl-3 text-right font-semibold">{s.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "exams" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreateExam} className="bloom-card-white rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-medium inline-flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Add Dynamic Examination (Admin)
            </h2>
            <div>
              <label htmlFor="adm-ex-name" className="block text-xs font-semibold mb-1">Examination Name</label>
              <input id="adm-ex-name" required value={examName} onChange={(e) => setExamName(e.target.value)} placeholder="e.g., SSC Selection Post" className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-ex-code" className="block text-xs font-semibold mb-1">Code</label>
                <input id="adm-ex-code" required value={examCode} onChange={(e) => setExamCode(e.target.value)} placeholder="SSCSP" className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
              </div>
              <div>
                <label htmlFor="adm-ex-cat" className="block text-xs font-semibold mb-1">Category</label>
                <select id="adm-ex-cat" value={examCatId} onChange={(e) => setExamCatId(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm">
                  {props.categories.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="adm-ex-body" className="block text-xs font-semibold mb-1">Conducting Body</label>
              <input id="adm-ex-body" value={examBody} onChange={(e) => setExamBody(e.target.value)} placeholder="SSC / NTA / UPSC" className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
            </div>
            <button type="submit" className="h-10 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer">
              Create Examination
            </button>
          </form>

          <form onSubmit={handleCreateTest} className="bloom-card-white rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-medium inline-flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Create &amp; Schedule Mock Test
            </h2>
            <div>
              <label htmlFor="adm-t-title" className="block text-xs font-semibold mb-1">Test Title</label>
              <input id="adm-t-title" required value={testTitle} onChange={(e) => setTestTitle(e.target.value)} placeholder="e.g., All-India Reasoning Mega Mock" className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-t-ex" className="block text-xs font-semibold mb-1">Examination</label>
                <select id="adm-t-ex" value={testExamId} onChange={(e) => setTestExamId(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm">
                  {props.exams.map((ex) => <option key={ex.id} value={ex.id}>{ex.name_en}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="adm-t-sub" className="block text-xs font-semibold mb-1">Primary Subject</label>
                <select id="adm-t-sub" value={testSubjectId} onChange={(e) => setTestSubjectId(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm">
                  {props.subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="adm-t-dur" className="block text-xs font-semibold mb-1">Duration (m)</label>
                <input id="adm-t-dur" type="number" min={5} value={testDuration} onChange={(e) => setTestDuration(Number(e.target.value))} className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
              </div>
              <div>
                <label htmlFor="adm-t-pos" className="block text-xs font-semibold mb-1">+Marks/Q</label>
                <input id="adm-t-pos" type="number" step="0.5" value={testMarksQ} onChange={(e) => setTestMarksQ(Number(e.target.value))} className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
              </div>
              <div>
                <label htmlFor="adm-t-neg" className="block text-xs font-semibold mb-1">-Negative</label>
                <input id="adm-t-neg" type="number" step="0.25" value={testNegMarks} onChange={(e) => setTestNegMarks(Number(e.target.value))} className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={testIsLive} onChange={(e) => setTestIsLive(e.target.checked)} />
              Schedule as Live Exam
            </label>
            <button type="submit" className="block h-10 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer">
              Publish Mock Test
            </button>
          </form>
        </div>
      )}

      {tab === "questions" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddQuestion} className="bloom-card-white rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-medium">Add Question to Central Bank</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="q-sub" className="block text-xs font-semibold mb-1">Subject</label>
                <select id="q-sub" value={qSubj} onChange={(e) => setQSubj(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs">
                  {props.subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="q-top" className="block text-xs font-semibold mb-1">Topic</label>
                <select id="q-top" value={qTopic} onChange={(e) => setQTopic(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs">
                  {props.topics.filter((t) => t.subject_id === qSubj).map((t) => <option key={t.id} value={t.id}>{t.name_en}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="q-text" className="block text-xs font-semibold mb-1">Question Prompt</label>
              <textarea id="q-text" required rows={2} value={qText} onChange={(e) => setQText(e.target.value)} className="w-full p-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Option A" value={optA} onChange={(e) => setOptA(e.target.value)} className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs" />
              <input required placeholder="Option B" value={optB} onChange={(e) => setOptB(e.target.value)} className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs" />
              <input required placeholder="Option C" value={optC} onChange={(e) => setOptC(e.target.value)} className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs" />
              <input required placeholder="Option D" value={optD} onChange={(e) => setOptD(e.target.value)} className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select value={correctOpt} onChange={(e) => setCorrectOpt(e.target.value)} className="h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs">
                <option value="a">Correct: A</option>
                <option value="b">Correct: B</option>
                <option value="c">Correct: C</option>
                <option value="d">Correct: D</option>
              </select>
              <input required placeholder="Explanation" value={qExp} onChange={(e) => setQExp(e.target.value)} className="col-span-2 h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs" />
            </div>
            <button type="submit" className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer">
              Save Question
            </button>
          </form>

          <form onSubmit={handleBulkImport} className="bloom-card-white rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-medium inline-flex items-center gap-2">
              <Upload className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Bulk CSV Import (Duplicate-Protected)
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Pipe-separated CSV format: <code>question|optA|optB|optC|optD|correct|explanation|subjectId|topicId|difficulty</code>
            </p>
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full p-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] font-mono text-xs"
            />
            <button type="submit" className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer">
              Import CSV Batch
            </button>
          </form>
        </div>
      )}

      {tab === "ai" && (
        <section className="bloom-card-white rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-medium">AI-Generated Questions Pending Editorial Review</h2>
          {pendingList.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">All AI drafts have been reviewed.</p>
          ) : (
            <div className="space-y-3">
              {pendingList.map((pq) => (
                <article key={pq.id} className="rounded-xl border border-[var(--border-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--surface-lavender-soft)] font-semibold">
                      {pq.subject_name} • {pq.topic_name} • {pq.difficulty}
                    </span>
                    <p className="font-medium text-sm text-[var(--ink-primary)] pt-1">{pq.question_text_en}</p>
                    <p className="text-[var(--ink-secondary)]">Explanation: {pq.explanation_en}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAiReview(pq.id, "approved")}
                      className="h-8 px-3.5 rounded-full bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAiReview(pq.id, "rejected")}
                      className="h-8 px-3.5 rounded-full bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "ops" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await postAdmin({ action: "create_announcement", title: annTitle, body: annBody }, "Announcement published.");
              if (ok) {
                setAnnTitle("");
                setAnnBody("");
              }
            }}
            className="bloom-card-white rounded-2xl p-6 space-y-3"
          >
            <h2 className="text-lg font-medium inline-flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[var(--accent-indigo)]" aria-hidden="true" />
              Publish Announcement
            </h2>
            <input required placeholder="Announcement title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
            <textarea required rows={3} placeholder="Details for students..." value={annBody} onChange={(e) => setAnnBody(e.target.value)} className="w-full p-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
            <button type="submit" className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer">
              Publish Notice
            </button>
            <div className="pt-2 space-y-1.5 text-xs">
              {props.announcements.slice(0, 3).map((a) => (
                <div key={a.id} className="rounded-lg bg-[var(--surface-page)] p-2.5">
                  <strong>{a.title_en}</strong>: {a.body_en}
                </div>
              ))}
            </div>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await postAdmin({ action: "create_coupon", code: couponCode, discountPct: couponPct }, `Coupon ${couponCode.toUpperCase()} saved.`);
              if (ok) setCouponCode("");
            }}
            className="bloom-card-white rounded-2xl p-6 space-y-3"
          >
            <h2 className="text-lg font-medium">Configure Promo Coupons</h2>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Code (e.g. EXAM30)" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm uppercase" />
              <input type="number" min={5} max={90} value={couponPct} onChange={(e) => setCouponPct(Number(e.target.value))} className="h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] text-sm" />
            </div>
            <button type="submit" className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer">
              Save Coupon
            </button>
            <div className="pt-2 space-y-1.5 text-xs">
              {props.coupons.map((c) => (
                <div key={c.code} className="flex justify-between rounded-lg bg-[var(--surface-page)] p-2.5">
                  <strong>{c.code}</strong>
                  <span>{c.discount_pct}% off ({c.used_count} used)</span>
                </div>
              ))}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
