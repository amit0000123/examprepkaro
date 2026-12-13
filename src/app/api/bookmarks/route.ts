import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to bookmark items." }, { status: 401 });
  }

  const body = (await req.json()) as { targetType?: "question" | "test"; targetId?: string };
  const targetType = body.targetType === "question" ? "question" : body.targetType === "test" ? "test" : null;
  const targetId = String(body.targetId || "").trim();

  if (!targetType || !targetId) {
    return NextResponse.json({ error: "Invalid bookmark request." }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare(`SELECT id FROM bookmarks WHERE user_id = ? AND target_type = ? AND target_id = ?`)
    .get(user.id, targetType, targetId) as { id: string } | undefined;

  if (existing) {
    db.prepare(`DELETE FROM bookmarks WHERE id = ?`).run(existing.id);
    return NextResponse.json({ bookmarked: false });
  }

  db.prepare(
    `INSERT INTO bookmarks (id, user_id, target_type, target_id) VALUES (?, ?, ?, ?)`
  ).run(`bmk-${crypto.randomUUID()}`, user.id, targetType, targetId);

  return NextResponse.json({ bookmarked: true });
}
