import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import type { Language } from "@/lib/types";

export const metadata: Metadata = {
  title: "ExamBloom | Competitive Exam & Mock Test Platform",
  description:
    "1,050+ mock tests across Government, SSC, Banking, Railway, Teaching, Defence, UPSC, Placement, Language & JEE/NEET exams with a real CBT engine and AI analytics."
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("exambloom_lang")?.value;
  const initialLang: Language =
    cookieLang === "hi" || user?.languagePref === "hi" ? "hi" : "en";

  return (
    <html lang={initialLang} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('exambloom_theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`
          }}
        />
      </head>
      <body>
        <AppShell initialUser={user} initialLang={initialLang}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
