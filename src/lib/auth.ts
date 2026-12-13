import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import type { UserRole, UserSession } from "./types";

export const SESSION_COOKIE_NAME = "exambloom_session";

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const sessionId = `ses-${crypto.randomUUID()}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)`
  ).run(sessionId, userId, tokenHash, expiresAt);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt)
  });

  return rawToken;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const db = getDb();
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(rawToken));
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT u.id, u.name, u.email, u.role, u.language_pref, u.points, u.streak_days,
             u.subscription_plan, u.subscription_expires_at, s.expires_at as session_expires
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
    `
    )
    .get(hashToken(rawToken)) as
    | {
        id: string;
        name: string;
        email: string;
        role: UserRole;
        language_pref: "en" | "hi";
        points: number;
        streak_days: number;
        subscription_plan: string;
        subscription_expires_at: string | null;
        session_expires: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.session_expires).getTime() < Date.now()) {
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(rawToken));
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    languagePref: row.language_pref,
    points: row.points,
    streakDays: row.streak_days,
    subscriptionPlan: row.subscription_plan,
    subscriptionExpiresAt: row.subscription_expires_at
  };
}

export async function requireUser(allowedRoles?: UserRole[]): Promise<UserSession> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
