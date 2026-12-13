"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Tag, ShieldCheck } from "lucide-react";
import { useAppContext } from "@/components/AppShell";

interface PlanItem {
  id: string;
  slug: string;
  name_en: string;
  billing_cycle: string;
  price_inr: number;
  features_json: string;
}

export function PricingClient({
  plans,
  currentPlan,
  isSignedIn
}: {
  plans: PlanItem[];
  currentPlan: string;
  isSignedIn: boolean;
}) {
  const [coupon, setCoupon] = useState("");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { refreshUser } = useAppContext();
  const router = useRouter();

  async function handleCheckout(planId: string) {
    if (!isSignedIn) {
      router.push("/auth");
      return;
    }
    setLoadingPlan(planId);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/subscriptions/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, couponCode: coupon.trim() || undefined })
      });
      const data = (await res.json()) as {
        ok?: boolean;
        planName?: string;
        amountPaid?: number;
        couponApplied?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Checkout failed.");
        return;
      }
      await refreshUser();
      setMessage(
        `Activated ${data.planName} (Test Mode) — Paid ₹${data.amountPaid}${
          data.couponApplied ? ` with coupon ${data.couponApplied}` : ""
        }.`
      );
      router.refresh();
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="mx-auto max-w-[72rem] px-4 sm:px-8 py-8 space-y-8">
      <header className="bloom-card-lavender rounded-[24px] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-[40rem]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
            Flexible Passes &amp; Test Series
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
            Unlock All 1,050+ Mock Tests
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Choose Monthly, Quarterly, Annual, or Exam-Specific passes. Try coupon codes <code>BLOOM20</code> (20% off) or <code>ASPIRANT50</code> (50% off) in Test Mode.
          </p>
        </div>

        <div className="w-full lg:w-80 space-y-1.5">
          <label htmlFor="coupon-input" className="text-xs font-semibold inline-flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" />
            Have a coupon code?
          </label>
          <input
            id="coupon-input"
            type="text"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value.toUpperCase())}
            placeholder="e.g. BLOOM20"
            className="w-full h-10 px-4 rounded-full bg-[var(--surface-card)] border border-[var(--border-strong)] text-sm uppercase"
          />
        </div>
      </header>

      {message && (
        <div role="status" className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 p-4 text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 p-4 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {plans.map((p) => {
          const features = JSON.parse(p.features_json || "[]") as string[];
          const isHighlight = p.slug === "premium-quarterly" || p.slug === "premium-annual";
          return (
            <article
              key={p.id}
              className={`rounded-[22px] p-6 flex flex-col justify-between gap-6 ${
                isHighlight ? "bloom-card-midnight" : "bloom-card-white"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase font-semibold tracking-wider opacity-80">
                    {p.billing_cycle}
                  </span>
                  {isHighlight && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white font-semibold">
                      Popular
                    </span>
                  )}
                </div>

                <div>
                  <h2 className={`text-xl font-medium ${isHighlight ? "text-white" : ""}`}>{p.name_en}</h2>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold">₹{p.price_inr}</span>
                    <span className={`text-xs ${isHighlight ? "text-[#c8c5de]" : "text-[var(--ink-muted)]"}`}>
                      / {p.billing_cycle}
                    </span>
                  </div>
                </div>

                <ul className="space-y-2 text-xs">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isHighlight ? "text-[#aba4f7]" : "text-[var(--accent-indigo)]"
                        }`}
                        aria-hidden="true"
                      />
                      <span className={isHighlight ? "text-[#e9e8fb]" : "text-[var(--ink-secondary)]"}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={loadingPlan === p.id}
                onClick={() => handleCheckout(p.id)}
                className={`w-full h-10 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                  isHighlight
                    ? "bg-white text-[#211e3d] hover:bg-[#ebe9ff]"
                    : "bloom-pill-btn"
                }`}
              >
                {loadingPlan === p.id
                  ? "Processing (Test Mode)..."
                  : isSignedIn
                  ? `Activate ${p.name_en}`
                  : "Sign In to Activate"}
              </button>
            </article>
          );
        })}
      </div>

      {isSignedIn && (
        <p className="text-xs text-[var(--ink-muted)] text-center">
          Current active account tier: <strong className="uppercase">{currentPlan}</strong> (Test-mode checkout simulates payment cleanly without external card charges).
        </p>
      )}
    </div>
  );
}
