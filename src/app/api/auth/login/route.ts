import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { getDb, verifyPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, name, email, password_hash, role, language_pref, points, streak_days, subscription_plan FROM users WHERE lower(email) = ?`
      )
      .get(email) as
      | {
          id: string;
          name: string;
          email: string;
          password_hash: string;
          role: string;
          language_pref: string;
          points: number;
          streak_days: number;
          subscription_plan: string;
        }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await createSession(user.id);
    db.prepare(`UPDATE users SET last_active_date = date('now') WHERE id = ?`).run(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        languagePref: user.language_pref,
        points: user.points,
        streakDays: user.streak_days,
        subscriptionPlan: user.subscription_plan
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
