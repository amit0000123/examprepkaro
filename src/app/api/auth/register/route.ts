import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { getDb, hashPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      targetExamId?: string;
    };
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json({ error: "Name must be between 2 and 80 characters." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare(`SELECT id FROM users WHERE lower(email) = ?`).get(email);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const id = `usr-${crypto.randomUUID()}`;
    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, language_pref, target_exam_id, points, streak_days, last_active_date, subscription_plan)
       VALUES (?, ?, ?, ?, 'student', 'en', ?, 50, 1, date('now'), 'free')`
    ).run(id, name, email, hashPassword(password), body.targetExamId || "ex-ssc-cgl");

    await createSession(id);

    return NextResponse.json(
      {
        user: {
          id,
          name,
          email,
          role: "student",
          languagePref: "en",
          points: 50,
          streakDays: 1,
          subscriptionPlan: "free"
        }
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
