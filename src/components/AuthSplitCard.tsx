"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/components/AppShell";
import { ArrowRight, KeyRound, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Student (Aarav)", email: "student@exambloom.in", pass: "Student@123", role: "Student" },
  { label: "Admin (Dr. Kavita)", email: "admin@exambloom.in", pass: "Admin@123", role: "Admin" },
  { label: "Editor (Rohan)", email: "editor@exambloom.in", pass: "Editor@123", role: "Editor" },
  { label: "Teacher (Meera)", email: "teacher@exambloom.in", pass: "Teacher@123", role: "Teacher" }
];

export function AuthSplitCard({ showDemoWhenSignedIn = false }: { showDemoWhenSignedIn?: boolean }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("student@exambloom.in");
  const [password, setPassword] = useState("Student@123");
  const [showPass, setShowPass] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, lang, setLang, refreshUser } = useAppContext();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      await refreshUser();
      router.push(data.user?.role === "admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  async function quickLogin(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setMode("login");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPass })
      });
      const data = (await res.json()) as { user?: { role: string } };
      if (res.ok) {
        await refreshUser();
        router.push(
          data.user && ["admin", "editor", "teacher"].includes(data.user.role) ? "/admin" : "/dashboard"
        );
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  if (user && showDemoWhenSignedIn) {
    return (
      <div className="bloom-card-white rounded-[22px] p-6 sm:p-7 w-full max-w-[27rem] mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Active Session
          </span>
          <span className="text-xs font-semibold uppercase text-[var(--accent-indigo)]">
            {user.role} • {user.subscriptionPlan}
          </span>
        </div>

        <div>
          <h2 className="text-xl font-bold">{user.name}</h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">{user.email}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-[var(--surface-lavender-soft)] p-3">
            <span className="text-[var(--ink-muted)] block">Focus Streak</span>
            <strong className="text-lg">{user.streakDays} days</strong>
          </div>
          <div className="rounded-xl bg-[var(--surface-lavender-soft)] p-3">
            <span className="text-[var(--ink-muted)] block">Points</span>
            <strong className="text-lg">{user.points.toLocaleString()}</strong>
          </div>
        </div>

        <div className="space-y-2">
          <Link
            href="/dashboard"
            className="w-full h-11 rounded-xl bloom-pill-btn text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <span>Open Student Dashboard</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/tests/test-ssc-cgl-full-1"
            className="w-full h-10 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-[var(--accent-indigo)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" />
            Launch Live CBT Mock
          </Link>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-semibold text-[var(--accent-indigo)]">
          <Link href="/auth" className="hover:underline">Switch Role</Link>
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            className="hover:underline cursor-pointer"
          >
            Select Language · {lang.toUpperCase()}
          </button>
        </div>

        <p className="text-center text-xs text-[var(--ink-muted)] flex items-center justify-center gap-1.5">
          <span aria-hidden="true">🇮🇳</span> Made in India, for India
        </p>
      </div>
    );
  }

  return (
    <div className="bloom-card-white rounded-[22px] p-6 sm:p-7 w-full max-w-[27rem] mx-auto space-y-4">
      {/* Segmented Sign in / Sign up Switch matching Uploaded Template */}
      <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--surface-lavender-soft)]">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError("");
            setInfo("");
          }}
          className={`h-9 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            mode === "login"
              ? "bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-sm"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError("");
            setInfo("");
            setEmail("");
            setPassword("");
          }}
          className={`h-9 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            mode === "register"
              ? "bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-sm"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Sign up
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200">
          {error}
        </div>
      )}
      {info && (
        <div role="status" className="rounded-xl bg-[var(--surface-lavender-soft)] px-3.5 py-2.5 text-xs text-[var(--ink-primary)]">
          {info}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === "register" && (
          <div>
            <label htmlFor="tpl-name" className="block text-xs font-semibold mb-1.5">
              Full Name
            </label>
            <input
              id="tpl-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Aarav Sharma"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-sm placeholder:text-[var(--ink-muted)]/60"
            />
          </div>
        )}

        <div>
          <label htmlFor="tpl-email" className="block text-xs font-semibold mb-1.5">
            Email Id / Phone Number
          </label>
          <input
            id="tpl-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            placeholder="you@example.com or 98..."
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-sm placeholder:text-[var(--ink-muted)]/60"
          />
        </div>

        <div>
          <label htmlFor="tpl-pass" className="block text-xs font-semibold mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              id="tpl-pass"
              type={showPass ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="••••••••"
              className="w-full h-11 pl-3.5 pr-14 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-sm placeholder:text-[var(--ink-muted)]/60"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              aria-pressed={showPass}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {showPass ? "Hide" : "Show"}
            </button>
          </div>
          {mode === "login" && (
            <div className="text-right mt-1.5">
              <button
                type="button"
                onClick={() =>
                  setInfo("Use Demo Role Access below or sign in with student@exambloom.in / Student@123.")
                }
                className="text-xs font-semibold text-[var(--accent-indigo)] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl bg-[#9b97f0] hover:bg-[#6b65eb] dark:bg-[#8b85f7] dark:hover:bg-[#7a73f0] text-white dark:text-[#0f1123] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>

      {mode === "login" && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowRoleMenu((v) => !v)}
            className="text-xs font-semibold text-[var(--accent-indigo)] hover:underline cursor-pointer"
          >
            Sign in with 1-Click Demo Role
          </button>
        </div>
      )}

      <div className="flex items-center gap-3 text-[11px] text-[var(--ink-muted)]">
        <span className="flex-1 h-px bg-[var(--border-subtle)]" />
        <span>or</span>
        <span className="flex-1 h-px bg-[var(--border-subtle)]" />
      </div>

      {/* Institutional / Role Quick Sign-In Box */}
      <button
        type="button"
        onClick={() => setShowRoleMenu((v) => !v)}
        className="w-full h-11 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--accent-indigo)] flex items-center justify-center gap-2.5 text-xs font-semibold transition-colors cursor-pointer"
      >
        <KeyRound className="w-4 h-4 text-[#f39129]" aria-hidden="true" />
        <span>Quick Access:</span>
        <span className="text-[#22c55e] font-bold">Student</span>
        <span className="text-[var(--ink-muted)]">•</span>
        <span className="text-[var(--accent-indigo)] font-bold">Admin / Staff</span>
      </button>

      {showRoleMenu && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              disabled={loading}
              onClick={() => quickLogin(acc.email, acc.pass)}
              className="text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-2 hover:border-[var(--accent-indigo)] cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>{acc.role}</span>
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-indigo)]" aria-hidden="true" />
              </div>
              <span className="block text-[10px] text-[var(--ink-muted)] truncate">{acc.label}</span>
            </button>
          ))}
        </div>
      )}

      <p className="text-[11px] text-center text-[var(--ink-muted)] leading-relaxed">
        By continuing you agree to the{" "}
        <Link href="/exams" className="text-[var(--accent-indigo)] underline">
          Platform Guidelines
        </Link>{" "}
        and{" "}
        <Link href="/leaderboard" className="text-[var(--accent-indigo)] underline">
          Fair Ranking Policy
        </Link>
        .
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-semibold text-[var(--accent-indigo)]">
        <Link href="/ai-studio" className="hover:underline">
          Help &amp; AI Support
        </Link>
        <button
          type="button"
          onClick={() => setLang(lang === "en" ? "hi" : "en")}
          className="hover:underline cursor-pointer"
        >
          Select Language · {lang.toUpperCase()}
        </button>
      </div>

      <p className="text-center text-xs text-[var(--ink-secondary)] flex items-center justify-center gap-1.5">
        <span aria-hidden="true">🇮🇳</span> Made in India, for India
      </p>
    </div>
  );
}
