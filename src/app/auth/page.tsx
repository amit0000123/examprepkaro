import React from "react";
import { Check } from "lucide-react";
import { BrandLogo } from "@/components/AppShell";
import { AuthSplitCard } from "@/components/AuthSplitCard";

export default function AuthPage() {
  return (
    <div className="mx-auto max-w-[70rem] px-4 sm:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column matching Uploaded ExamPrepKaro Screenshot */}
        <div className="lg:col-span-6 space-y-6">
          <BrandLogo size="lg" />

          <h1 className="text-3xl sm:text-[2.5rem] font-bold tracking-tight leading-[1.16] text-[var(--ink-primary)]">
            Mock test and
            <br />
            performance review coach.
          </h1>

          <p className="text-sm sm:text-base text-[var(--ink-secondary)] max-w-[44ch] leading-relaxed">
            Sit the real paper in the real interface, then find out exactly where your next hour of study returns the most marks.
          </p>

          <ul className="space-y-3 text-sm text-[var(--ink-secondary)] pt-1">
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-[#22c55e] shrink-0 stroke-[2.5]" aria-hidden="true" />
              <span>1,300+ mock papers, in the real exam-hall interface</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-[#22c55e] shrink-0 stroke-[2.5]" aria-hidden="true" />
              <span>Chapter-level mastery across every mock you take</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-[#22c55e] shrink-0 stroke-[2.5]" aria-hidden="true" />
              <span>Bilingual English &amp; हिन्दी support with AI revision plans</span>
            </li>
          </ul>

          <div className="pt-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] shadow-xs">
              <span aria-hidden="true">🇮🇳</span> Made in India, for India
            </span>
          </div>
        </div>

        {/* Right Floating White Sign-In Card */}
        <div className="lg:col-span-6">
          <AuthSplitCard />
        </div>
      </div>
    </div>
  );
}
