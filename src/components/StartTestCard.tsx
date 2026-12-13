"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Play, Lock, AlertCircle } from "lucide-react";

export function StartTestCard({
  testId,
  isPremium,
  isSignedIn,
  userPlan,
  initialBookmarked
}: {
  testId: string;
  isPremium: boolean;
  isSignedIn: boolean;
  userPlan: string;
  initialBookmarked: boolean;
}) {
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const router = useRouter();

  const locked = isPremium && userPlan === "free";

  async function handleStart() {
    if (!isSignedIn) {
      router.push("/auth");
      return;
    }
    if (!agreed) {
      setError("Please confirm you have read the examination instructions.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testId })
      });
      const data = (await res.json()) as { attemptId?: string; error?: string; code?: string };
      if (!res.ok) {
        if (data.code === "PREMIUM_REQUIRED") {
          setError("This test requires a Basic or Premium subscription pass.");
        } else {
          setError(data.error || "Could not start test.");
        }
        return;
      }
      router.push(`/tests/${testId}/attempt?attemptId=${data.attemptId}`);
    } catch {
      setError("Network error while starting test.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleBookmark() {
    if (!isSignedIn) {
      router.push("/auth");
      return;
    }
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType: "test", targetId: testId })
    });
    if (res.ok) {
      const d = (await res.json()) as { bookmarked: boolean };
      setBookmarked(d.bookmarked);
    }
  }

  return (
    <div className="bloom-card-white rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-base">Ready to Begin?</h2>
        <button
          type="button"
          onClick={toggleBookmark}
          aria-pressed={bookmarked}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
            bookmarked
              ? "bg-[var(--surface-lavender)] border-[var(--accent-indigo)] text-[var(--ink-primary)]"
              : "border-[var(--border-subtle)] text-[var(--ink-secondary)]"
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
          {bookmarked ? "Saved" : "Bookmark"}
        </button>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[var(--ink-secondary)] cursor-pointer">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 rounded"
        />
        <span>
          I have read the marking scheme, negative marking rules, and auto-submit instructions.
        </span>
      </label>

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {locked && isSignedIn ? (
        <Link
          href="/pricing"
          className="w-full h-11 rounded-full bloom-pill-btn text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <Lock className="w-4 h-4" aria-hidden="true" /> Unlock with Pass
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleStart}
          disabled={loading}
          className="w-full h-11 rounded-full bloom-pill-btn text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          <span>
            {loading ? "Preparing CBT Workspace..." : isSignedIn ? "Start Mock Test" : "Sign In to Start"}
          </span>
        </button>
      )}
    </div>
  );
}
