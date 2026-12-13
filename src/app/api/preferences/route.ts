import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const body = (await req.json()) as { language?: string };
  const lang = body.language === "hi" ? "hi" : "en";

  const cookieStore = await cookies();
  cookieStore.set("exambloom_lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });

  const user = await getCurrentUser();
  if (user) {
    getDb().prepare(`UPDATE users SET language_pref = ? WHERE id = ?`).run(lang, user.id);
  }

  return NextResponse.json({ language: lang });
}
