"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Moon, Sun, Menu, X, LogOut, ShieldCheck } from "lucide-react";
import { getCopy } from "@/lib/i18n";
import type { Language, UserSession } from "@/lib/types";

interface AppContextValue {
  user: UserSession | null;
  lang: Language;
  setLang: (lang: Language) => void;
  refreshUser: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  user: null,
  lang: "en",
  setLang: () => {},
  refreshUser: async () => {}
});

export function useAppContext() {
  return useContext(AppContext);
}

export function BrandLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const iconCls = size === "lg" ? "w-9 h-9" : size === "sm" ? "w-6 h-6" : "w-7 h-7";
  const textCls = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 36 36" className={iconCls} aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="#22c55e" />
        <path d="M18 2 A16 16 0 0 0 2.5 22 L18 18 Z" fill="#f39129" />
        <path
          d="M11 18.5 L15.8 23.2 L25.5 13.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`${textCls} font-bold tracking-tight`}>
        <span className="text-[var(--ink-primary)]">ExamPrep</span>
        <span className="text-[#f39129]">Karo</span>
      </span>
    </span>
  );
}

export function AppShell({
  initialUser,
  initialLang,
  children
}: {
  initialUser: UserSession | null;
  initialLang: Language;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<UserSession | null>(initialUser);
  const [lang, setLangState] = useState<Language>(initialLang);
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isAttemptRoute = pathname?.includes("/attempt");

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function refreshUser() {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { user: UserSession | null };
      setUser(data.user);
    }
  }

  async function setLang(next: Language) {
    setLangState(next);
    await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: next })
    });
    router.refresh();
  }

  function toggleTheme() {
    const nextDark = !dark;
    setDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("exambloom_theme", nextDark ? "dark" : "light");
    } catch {
      // ignore
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const copy = getCopy(lang);

  if (isAttemptRoute) {
    return (
      <AppContext.Provider value={{ user, lang, setLang, refreshUser }}>
        {children}
      </AppContext.Provider>
    );
  }

  const navItems = [
    { href: "/exams", label: copy.nav.exams },
    { href: "/subjects", label: copy.nav.subjects },
    { href: "/dashboard", label: copy.nav.dashboard },
    { href: "/ai-studio", label: copy.nav.ai },
    { href: "/leaderboard", label: copy.nav.leaderboard },
    { href: "/pricing", label: copy.nav.pricing }
  ];

  return (
    <AppContext.Provider value={{ user, lang, setLang, refreshUser }}>
      <a
        href="#main-content"
        className="visually-hidden focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#5e56e7] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="min-h-dvh flex flex-col">
        {/* Clean Minimal Header matching Luminous Uploaded Template */}
        <header className="w-full px-4 sm:px-8 py-4 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="mx-auto max-w-[72rem] flex items-center justify-between gap-4">
            <Link href="/" className="shrink-0">
              <BrandLogo size="sm" />
            </Link>

            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-6 text-[13px] font-medium text-[var(--ink-secondary)]">
                {navItems.map((item) => {
                  const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`py-2 transition-colors hover:text-[var(--accent-indigo)] ${
                          active ? "text-[var(--accent-indigo)] font-semibold" : ""
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                {user && ["admin", "teacher", "editor"].includes(user.role) && (
                  <li>
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1 py-2 text-[var(--accent-indigo)] font-semibold"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      {copy.nav.admin}
                    </Link>
                  </li>
                )}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(lang === "en" ? "hi" : "en")}
                className="h-9 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-semibold hover:border-[var(--accent-indigo)] transition-colors cursor-pointer"
                aria-label="Switch language between English and Hindi"
              >
                {lang === "en" ? "EN" : "हिं"}
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="h-9 w-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] inline-grid place-items-center hover:border-[var(--accent-indigo)] transition-colors cursor-pointer"
                aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                aria-pressed={dark}
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {user ? (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    href="/dashboard"
                    className="h-9 pl-2 pr-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-semibold inline-flex items-center gap-2 hover:border-[var(--accent-indigo)]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#5e56e7] text-white grid place-items-center text-[10px] font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <span>{user.name.split(" ")[0]}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="h-9 w-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] inline-grid place-items-center hover:border-[var(--accent-indigo)] cursor-pointer"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth"
                  className="hidden sm:inline-flex h-9 px-4 rounded-xl bloom-pill-btn text-xs font-semibold items-center"
                >
                  Sign in
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden h-9 w-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] inline-grid place-items-center cursor-pointer"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="lg:hidden mt-3 mx-auto max-w-[72rem] bloom-card-white rounded-2xl p-4">
              <ul className="grid grid-cols-2 gap-2 text-sm font-medium">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="block rounded-xl px-3 py-2.5 hover:bg-[var(--surface-lavender-soft)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/admin"
                    className="block rounded-xl px-3 py-2.5 text-[var(--accent-indigo)] font-semibold hover:bg-[var(--surface-lavender-soft)]"
                  >
                    {copy.nav.admin}
                  </Link>
                </li>
                <li>
                  {user ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left rounded-xl px-3 py-2.5 text-rose-600 font-semibold cursor-pointer"
                    >
                      Sign Out ({user.name.split(" ")[0]})
                    </button>
                  ) : (
                    <Link
                      href="/auth"
                      className="block rounded-xl px-3 py-2.5 font-semibold text-[var(--accent-indigo)]"
                    >
                      Sign in / Sign up
                    </Link>
                  )}
                </li>
              </ul>
            </div>
          )}
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="mt-14 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/70 px-4 sm:px-8 py-10">
          <div className="mx-auto max-w-[72rem] grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
            <div className="space-y-3">
              <BrandLogo size="sm" />
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Mock test and performance review coach. Practice 1,300+ exams in the real CBT interface with bilingual English &amp; हिन्दी support.
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                <span aria-hidden="true">🇮🇳</span> Made in India, for India
              </span>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-xs uppercase tracking-wider text-[var(--ink-muted)]">Exam Streams</h3>
              <ul className="space-y-2 text-[var(--ink-secondary)] text-xs">
                <li><Link href="/exams?category=ssc-exams" className="hover:underline">SSC &amp; Police Exams</Link></li>
                <li><Link href="/exams?category=banking-exams" className="hover:underline">Banking &amp; Insurance</Link></li>
                <li><Link href="/exams?category=upsc-exams" className="hover:underline">UPSC &amp; State PSC</Link></li>
                <li><Link href="/exams?category=competitive-academic" className="hover:underline">JEE, NEET, CAT &amp; GATE</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-xs uppercase tracking-wider text-[var(--ink-muted)]">Practice &amp; Tools</h3>
              <ul className="space-y-2 text-[var(--ink-secondary)] text-xs">
                <li><Link href="/subjects" className="hover:underline">Subject &amp; Topic Drills</Link></li>
                <li><Link href="/exams?testType=daily_quiz" className="hover:underline">Daily &amp; Current Affairs Quiz</Link></li>
                <li><Link href="/ai-studio" className="hover:underline">AI Mock Generator &amp; Plans</Link></li>
                <li><Link href="/leaderboard" className="hover:underline">All-India Leaderboard</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-xs uppercase tracking-wider text-[var(--ink-muted)]">Support &amp; Studio</h3>
              <ul className="space-y-2 text-[var(--ink-secondary)] text-xs">
                <li><Link href="/dashboard" className="hover:underline">Student Dashboard</Link></li>
                <li><Link href="/pricing" className="hover:underline">Test Series Subscriptions</Link></li>
                <li><Link href="/admin" className="hover:underline">Admin &amp; Question Studio</Link></li>
                <li><Link href="/auth" className="hover:underline">Help &amp; Sign In</Link></li>
              </ul>
            </div>
          </div>
        </footer>
      </div>
    </AppContext.Provider>
  );
}
