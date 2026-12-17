"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Clock,
  Maximize2,
  Minimize2,
  Flag,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import type { AnswerStatus, Language, QuestionOption, QuestionType } from "@/lib/types";

interface ExamQuestionItem {
  id: string;
  subject_name_en: string;
  topic_name_en: string;
  question_type: QuestionType;
  difficulty: string;
  question_text_en: string;
  question_text_hi: string;
  passage_text: string | null;
  image_url: string | null;
  options_json: string;
  marks: number;
  negative_marks: number;
  source_type: string;
  source_reference: string;
  section_id: string | null;
  sort_order: number;
  selected_answer_json: string | null;
  answer_status: AnswerStatus;
  is_bookmarked: number;
}

interface SectionItem {
  id: string;
  name_en: string;
  name_hi: string;
  time_limit_minutes: number | null;
}

interface TestMeta {
  id: string;
  title_en: string;
  title_hi: string;
  duration_minutes: number;
  marks_per_question: number;
  negative_marks: number;
}

export function CbtExamEngine({
  attemptId,
  test,
  sections,
  initialQuestions,
  initialLang
}: {
  attemptId: string;
  test: TestMeta;
  sections: SectionItem[];
  initialQuestions: ExamQuestionItem[];
  initialLang: Language;
}) {
  const router = useRouter();
  const [lang, setLang] = useState<Language>(initialLang);
  const [questions, setQuestions] = useState<ExamQuestionItem[]>(initialQuestions);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(test.duration_minutes * 60);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const confirmDialogRef = useRef<HTMLDialogElement>(null);
  const questionEnterRef = useRef<number>(Date.now());
  const autoSubmittedRef = useRef(false);

  // Local draft answers & statuses
  const [answers, setAnswers] = useState<Record<string, unknown>>(() => {
    const map: Record<string, unknown> = {};
    for (const q of initialQuestions) {
      if (q.selected_answer_json) {
        try {
          map[q.id] = JSON.parse(q.selected_answer_json);
        } catch {
          map[q.id] = null;
        }
      }
    }
    return map;
  });

  const [statuses, setStatuses] = useState<Record<string, AnswerStatus>>(() => {
    const map: Record<string, AnswerStatus> = {};
    initialQuestions.forEach((q, idx) => {
      map[q.id] = idx === 0 && q.answer_status === "not_visited" ? "not_answered" : q.answer_status;
    });
    return map;
  });

  const currentQ = questions[currentIdx];

  const handleFinalSubmit = useCallback(
    async (isAuto: boolean) => {
      if (submitting) return;
      setSubmitting(true);
      try {
        const elapsed = Math.max(1, test.duration_minutes * 60 - secondsLeft);
        const res = await fetch(`/api/attempts/${attemptId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ autoSubmit: isAuto, timeTakenSeconds: elapsed })
        });
        if (res.ok) {
          if (document.fullscreenElement) {
            await document.exitFullscreen().catch(() => {});
          }
          router.push(`/results/${attemptId}`);
          router.refresh();
        }
      } finally {
        setSubmitting(false);
      }
    },
    [attemptId, router, secondsLeft, submitting, test.duration_minutes]
  );

  // Countdown Timer + Auto-Submit
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            void handleFinalSubmit(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [handleFinalSubmit]);

  const parsedOptions: QuestionOption[] = useMemo(() => {
    if (!currentQ) return [];
    try {
      return JSON.parse(currentQ.options_json) as QuestionOption[];
    } catch {
      return [];
    }
  }, [currentQ]);

  const matchChoices: string[] = useMemo(() => {
    if (!currentQ || currentQ.question_type !== "match") return [];
    return parsedOptions.map((o) => o.match_right || "").filter(Boolean);
  }, [currentQ, parsedOptions]);

  function hasValue(val: unknown): boolean {
    if (val === null || val === undefined || val === "") return false;
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === "object") return Object.keys(val as Record<string, unknown>).length > 0;
    return true;
  }

  async function persistQuestionState(qId: string, val: unknown, nextStatus: AnswerStatus) {
    const spentSec = Math.max(1, Math.round((Date.now() - questionEnterRef.current) / 1000));
    questionEnterRef.current = Date.now();
    setStatuses((prev) => ({ ...prev, [qId]: nextStatus }));

    await fetch(`/api/attempts/${attemptId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId: qId,
        selectedAnswer: hasValue(val) ? val : null,
        status: nextStatus,
        timeSpentDelta: spentSec
      })
    });
  }

  function jumpTo(targetIndex: number) {
    if (targetIndex < 0 || targetIndex >= questions.length) return;
    const targetQ = questions[targetIndex];
    setStatuses((prev) => {
      if (prev[targetQ.id] === "not_visited") {
        return { ...prev, [targetQ.id]: "not_answered" };
      }
      return prev;
    });
    questionEnterRef.current = Date.now();
    setCurrentIdx(targetIndex);
  }

  async function handleSaveAndNext() {
    if (!currentQ) return;
    const val = answers[currentQ.id];
    const nextStatus: AnswerStatus = hasValue(val) ? "answered" : "not_answered";
    await persistQuestionState(currentQ.id, val, nextStatus);
    setStatusMessage(hasValue(val) ? "Response saved." : "Marked unattempted.");
    if (currentIdx < questions.length - 1) {
      jumpTo(currentIdx + 1);
    }
  }

  async function handleMarkForReview() {
    if (!currentQ) return;
    const val = answers[currentQ.id];
    const nextStatus: AnswerStatus = hasValue(val) ? "answered_marked" : "marked_review";
    await persistQuestionState(currentQ.id, val, nextStatus);
    setStatusMessage("Marked for review.");
    if (currentIdx < questions.length - 1) {
      jumpTo(currentIdx + 1);
    }
  }

  async function handleClearResponse() {
    if (!currentQ) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: null }));
    await persistQuestionState(currentQ.id, null, "not_answered");
    setStatusMessage("Response cleared.");
  }

  async function toggleQuestionBookmark() {
    if (!currentQ) return;
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType: "question", targetId: currentQ.id })
    });
    if (res.ok) {
      const data = (await res.json()) as { bookmarked: boolean };
      setQuestions((prev) =>
        prev.map((q) => (q.id === currentQ.id ? { ...q, is_bookmarked: data.bookmarked ? 1 : 0 } : q))
      );
    }
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore browser restrictions
    }
  }

  const counts = useMemo(() => {
    const vals = Object.values(statuses);
    return {
      answered: vals.filter((s) => s === "answered").length,
      answeredMarked: vals.filter((s) => s === "answered_marked").length,
      marked: vals.filter((s) => s === "marked_review").length,
      notAnswered: vals.filter((s) => s === "not_answered").length,
      notVisited: vals.filter((s) => s === "not_visited").length
    };
  }, [statuses]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  const timeLow = secondsLeft <= 300;

  if (!currentQ) {
    return <div className="p-10 text-center">No questions found for this mock test.</div>;
  }

  const questionPrompt =
    lang === "hi" && currentQ.question_text_hi ? currentQ.question_text_hi : currentQ.question_text_en;
  const selectedVal = answers[currentQ.id];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--surface-page)]">
      {/* CBT Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 sm:px-6 py-3">
        <div className="mx-auto max-w-[82rem] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/images/logo.jpg"
              alt="ExamPrepKaro Logo"
              width={28}
              height={28}
              className="w-7 h-7 rounded-full bg-white object-contain border border-[var(--border-subtle)] shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-semibold text-sm sm:text-base truncate">
                {lang === "hi" && test.title_hi ? test.title_hi : test.title_en}
              </h1>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Q {currentIdx + 1} of {questions.length} • {currentQ.subject_name_en} ({currentQ.topic_name_en})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              role="timer"
              aria-live="off"
              className={`h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-mono text-sm font-bold border ${
                timeLow
                  ? "bg-rose-50 border-rose-300 text-rose-700 dark:bg-rose-950/60 dark:border-rose-700 dark:text-rose-200"
                  : "bg-[var(--surface-lavender-soft)] border-[var(--border-subtle)] text-[var(--ink-primary)]"
              }`}
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>{formattedTime}</span>
            </div>

            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="h-9 px-3 rounded-full border border-[var(--border-subtle)] text-xs font-semibold cursor-pointer"
            >
              {lang === "en" ? "EN / हिं" : "हिं / EN"}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="hidden sm:inline-grid h-9 w-9 place-items-center rounded-full border border-[var(--border-subtle)] cursor-pointer"
              aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => confirmDialogRef.current?.showModal()}
              className="h-9 px-4 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer"
            >
              Submit Test
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        {sections.length > 0 && (
          <div className="mx-auto max-w-[82rem] mt-2.5 pt-2.5 border-t border-[var(--border-subtle)] flex items-center gap-2 overflow-x-auto">
            {sections.map((sec) => {
              const firstIdx = questions.findIndex((q) => q.section_id === sec.id);
              const isActive = currentQ.section_id === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => firstIdx >= 0 && jumpTo(firstIdx)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap border cursor-pointer ${
                    isActive
                      ? "bg-[#211e3d] text-white border-[#211e3d] dark:bg-[#dcd9ff] dark:text-[#16132b]"
                      : "bg-[var(--surface-page)] border-[var(--border-subtle)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {lang === "hi" && sec.name_hi ? sec.name_hi : sec.name_en}
                  {sec.time_limit_minutes ? ` (${sec.time_limit_minutes}m)` : ""}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main CBT Split Workspace */}
      <div className="flex-1 mx-auto w-full max-w-[82rem] p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Question Canvas */}
        <section className="lg:col-span-8 bloom-card-white rounded-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-sm">Question {currentIdx + 1}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-lavender-soft)] font-semibold uppercase text-[11px]">
                {currentQ.question_type.replace("_", " ")}
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">+{currentQ.marks}</span>
              <span className="text-rose-600 dark:text-rose-400 font-semibold">-{currentQ.negative_marks}</span>
              {currentQ.source_type === "ai_pending" && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-semibold">
                  AI Practice
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={toggleQuestionBookmark}
              aria-pressed={currentQ.is_bookmarked === 1}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-indigo)] cursor-pointer"
            >
              <Bookmark className={`w-4 h-4 ${currentQ.is_bookmarked ? "fill-current text-[var(--accent-indigo)]" : ""}`} />
              <span>{currentQ.is_bookmarked ? "Saved" : "Save Q"}</span>
            </button>
          </div>

          {/* Passage if passage-based */}
          {currentQ.passage_text && (
            <div className="rounded-xl bg-[var(--surface-page)] border border-[var(--border-subtle)] p-4 text-sm text-[var(--ink-secondary)] leading-relaxed">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                Reference Passage / Puzzle Data
              </p>
              <p>{currentQ.passage_text}</p>
            </div>
          )}

          {/* Diagram / Image if image-based */}
          {currentQ.image_url && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-3 max-w-md">
              <img
                src={currentQ.image_url}
                alt="Question diagram"
                className="w-full h-auto rounded-lg"
              />
            </div>
          )}

          <p className="text-base sm:text-lg font-medium leading-relaxed">{questionPrompt}</p>

          {/* Answer Input Area by Question Type */}
          <div className="space-y-2.5 pt-1">
            {(currentQ.question_type === "mcq_single" ||
              currentQ.question_type === "true_false" ||
              currentQ.question_type === "passage" ||
              currentQ.question_type === "image") &&
              parsedOptions.map((opt, idx) => {
                const checked = selectedVal === opt.id;
                const label = lang === "hi" && opt.text_hi ? opt.text_hi : opt.text_en;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                      checked
                        ? "border-[var(--accent-indigo)] bg-[var(--surface-lavender-soft)]"
                        : "border-[var(--border-subtle)] hover:bg-[var(--surface-page)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${currentQ.id}`}
                      checked={checked}
                      onChange={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.id }))}
                      className="w-4 h-4 accent-[#4b42b2]"
                    />
                    <span className="text-xs font-semibold text-[var(--ink-muted)] uppercase w-5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="text-sm sm:text-base">{label}</span>
                  </label>
                );
              })}

            {currentQ.question_type === "mcq_multi" &&
              parsedOptions.map((opt, idx) => {
                const arr = Array.isArray(selectedVal) ? (selectedVal as string[]) : [];
                const checked = arr.includes(opt.id);
                const label = lang === "hi" && opt.text_hi ? opt.text_hi : opt.text_en;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                      checked
                        ? "border-[var(--accent-indigo)] bg-[var(--surface-lavender-soft)]"
                        : "border-[var(--border-subtle)] hover:bg-[var(--surface-page)]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...arr, opt.id]
                          : arr.filter((x) => x !== opt.id);
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: next }));
                      }}
                      className="w-4 h-4 accent-[#4b42b2]"
                    />
                    <span className="text-xs font-semibold text-[var(--ink-muted)] uppercase w-5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="text-sm sm:text-base">{label}</span>
                  </label>
                );
              })}

            {currentQ.question_type === "numerical" && (
              <div className="space-y-3 max-w-xs">
                <label htmlFor="num-ans" className="block text-xs font-semibold text-[var(--ink-muted)]">
                  Enter exact numerical value
                </label>
                <input
                  id="num-ans"
                  type="text"
                  inputMode="decimal"
                  value={selectedVal !== null && selectedVal !== undefined ? String(selectedVal) : ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))}
                  placeholder="Type number..."
                  className="w-full h-11 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] font-mono text-base"
                />
                <div className="grid grid-cols-4 gap-1.5">
                  {["7", "8", "9", "←", "4", "5", "6", "-", "1", "2", "3", ".", "0", "Clear"].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        const curr = String(selectedVal ?? "");
                        if (key === "Clear") setAnswers((p) => ({ ...p, [currentQ.id]: "" }));
                        else if (key === "←") setAnswers((p) => ({ ...p, [currentQ.id]: curr.slice(0, -1) }));
                        else setAnswers((p) => ({ ...p, [currentQ.id]: curr + key }));
                      }}
                      className={`h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] text-xs font-semibold hover:bg-[var(--surface-lavender-soft)] cursor-pointer ${
                        key === "Clear" ? "col-span-3" : ""
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentQ.question_type === "match" && (
              <div className="space-y-2.5">
                {parsedOptions.map((opt) => {
                  const currentMap =
                    typeof selectedVal === "object" && selectedVal !== null
                      ? (selectedVal as Record<string, string>)
                      : {};
                  return (
                    <div
                      key={opt.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] p-3"
                    >
                      <span className="text-sm font-medium">
                        {opt.id}. {lang === "hi" && opt.text_hi ? opt.text_hi : opt.text_en}
                      </span>
                      <select
                        aria-label={`Match for ${opt.text_en}`}
                        value={currentMap[opt.id] || ""}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQ.id]: { ...currentMap, [opt.id]: e.target.value }
                          }))
                        }
                        className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-page)] text-xs"
                      >
                        <option value="">Select match...</option>
                        {matchChoices.map((choice) => (
                          <option key={choice} value={choice}>
                            {choice}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {statusMessage && (
            <p role="status" className="text-xs text-[var(--accent-indigo)] font-medium">
              {statusMessage}
            </p>
          )}

          {/* Action Footer */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleClearResponse}
                className="h-9 px-3.5 rounded-full border border-[var(--border-strong)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--surface-page)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Clear Response
              </button>
              <button
                type="button"
                onClick={handleMarkForReview}
                className="h-9 px-4 rounded-full bg-[#337ab7] hover:bg-[#286090] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" /> Mark for Review &amp; Next
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => jumpTo(currentIdx - 1)}
                className="h-9 px-3.5 rounded-full border border-[var(--border-strong)] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Previous
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                className="h-9 px-5 rounded-full bg-[#5cb85c] hover:bg-[#4cae4c] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{currentIdx === questions.length - 1 ? "Save" : "Save & Next"}</span>
                {currentIdx < questions.length - 1 && <ChevronRight className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </section>

        {/* Right: Question Palette */}
        <aside className="lg:col-span-4 bloom-card-white rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold text-sm">Question Palette</h2>

          <div className="grid grid-cols-2 gap-2 text-[11px] text-[var(--ink-secondary)]">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded bg-[#5cb85c] text-white grid place-items-center text-[10px] font-bold">
                {counts.answered}
              </span>
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded bg-[#dc3545] text-white grid place-items-center text-[10px] font-bold">
                {counts.notAnswered}
              </span>
              <span>Not Answered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#337ab7] text-white grid place-items-center text-[10px] font-bold">
                {counts.marked}
              </span>
              <span>Marked Review</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#f0ad4e] text-white grid place-items-center text-[10px] font-bold">
                {counts.answeredMarked}
              </span>
              <span>Ans &amp; Marked</span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 pt-2 border-t border-[var(--border-subtle)]">
            {questions.map((q, idx) => {
              const st = statuses[q.id] || "not_visited";
              const isCurrent = idx === currentIdx;
              const styleClass =
                st === "answered"
                  ? "bg-[#5cb85c] text-white border-[#5cb85c]"
                  : st === "not_answered"
                  ? "bg-[#dc3545] text-white border-[#dc3545]"
                  : st === "marked_review"
                  ? "bg-[#337ab7] text-white border-[#337ab7] rounded-full"
                  : st === "answered_marked"
                  ? "bg-[#f0ad4e] text-white border-[#5cb85c] ring-2 ring-[#5cb85c] rounded-full"
                  : "bg-[var(--surface-page)] text-[var(--ink-primary)] border-[var(--border-strong)]";

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => jumpTo(idx)}
                  aria-label={`Question ${idx + 1}, status ${st.replace("_", " ")}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`h-10 rounded-lg border text-xs font-semibold cursor-pointer ${styleClass} ${
                    isCurrent ? "ring-2 ring-offset-2 ring-[var(--accent-indigo)]" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => confirmDialogRef.current?.showModal()}
            className="w-full h-10 rounded-full bloom-pill-btn text-xs font-semibold cursor-pointer"
          >
            Finish &amp; Submit Exam
          </button>
        </aside>
      </div>

      {/* Submit Confirmation Native Dialog */}
      <dialog
        ref={confirmDialogRef}
        closedby="any"
        aria-labelledby="submit-dialog-title"
        className="m-auto p-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] w-[min(30rem,calc(100dvw-2rem))] backdrop:bg-[#14112a]/60 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[var(--accent-indigo)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 id="submit-dialog-title" className="text-lg font-semibold">
                Submit Examination?
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-1">
                Review your response summary before final evaluation. Unattempted questions carry zero negative marks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs bg-[var(--surface-page)] rounded-xl p-3.5">
            <div>Answered: <strong>{counts.answered + counts.answeredMarked}</strong></div>
            <div>Marked Only: <strong>{counts.marked}</strong></div>
            <div>Not Answered: <strong>{counts.notAnswered}</strong></div>
            <div>Not Visited: <strong>{counts.notVisited}</strong></div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <form method="dialog">
              <button
                type="submit"
                className="h-9 px-4 rounded-full border border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
              >
                Return to Test
              </button>
            </form>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleFinalSubmit(false)}
              className="h-9 px-5 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {submitting ? "Scoring..." : "Confirm Submit"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
