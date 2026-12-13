"use client";

import React, { useState } from "react";
import { Sparkles, Printer } from "lucide-react";

export function AiExplainButton({ questionId }: { questionId: string }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function askAi() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "explain_question", questionId })
      });
      if (res.ok) {
        const d = (await res.json()) as { explanation: string };
        setText(d.explanation);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pt-2">
      {!text ? (
        <button
          type="button"
          onClick={askAi}
          disabled={loading}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)] hover:underline cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {loading ? "Generating AI tip..." : "AI Strategy & Explanation"}
        </button>
      ) : (
        <div className="mt-2 rounded-xl bg-[var(--surface-lavender-soft)] p-3 text-xs text-[var(--ink-primary)] whitespace-pre-line">
          <strong className="block mb-1">AI Study Assistant Breakdown:</strong>
          {text}
        </div>
      )}
    </div>
  );
}

export function PrintCertificateButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="h-9 px-4 rounded-full bloom-pill-btn text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
    >
      <Printer className="w-3.5 h-3.5" aria-hidden="true" /> Print / Save PDF
    </button>
  );
}
