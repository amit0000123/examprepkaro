import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to activate a subscription plan." }, { status: 401 });
    }

    const body = (await req.json()) as { planId?: string; couponCode?: string };
    const planId = String(body.planId || "");
    const couponCode = String(body.couponCode || "").trim().toUpperCase();

    const db = getDb();
    const plan = db
      .prepare(`SELECT * FROM subscription_plans WHERE id = ? AND is_active = 1`)
      .get(planId) as
      | { id: string; slug: string; name_en: string; billing_cycle: string; price_inr: number }
      | undefined;

    if (!plan) {
      return NextResponse.json({ error: "Subscription plan not found." }, { status: 404 });
    }

    let finalAmount = plan.price_inr;
    let appliedCoupon: string | null = null;

    if (couponCode) {
      const coupon = db
        .prepare(`SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND used_count < max_uses`)
        .get(couponCode) as { code: string; discount_pct: number } | undefined;

      if (!coupon) {
        return NextResponse.json({ error: "Invalid or expired coupon code." }, { status: 400 });
      }
      finalAmount = Math.max(0, Math.round(plan.price_inr * (1 - coupon.discount_pct / 100)));
      appliedCoupon = coupon.code;
      db.prepare(`UPDATE coupons SET used_count = used_count + 1 WHERE code = ?`).run(coupon.code);
    }

    const daysToAdd =
      plan.billing_cycle === "annual" ? 365 : plan.billing_cycle === "quarterly" ? 90 : plan.billing_cycle === "monthly" ? 30 : 3650;
    const expiresAt = new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000).toISOString();
    const planTier = plan.slug.includes("free") ? "free" : plan.slug.includes("basic") ? "basic" : "premium";

    db.prepare(
      `INSERT INTO payments (id, user_id, plan_id, amount_inr, coupon_code, status) VALUES (?, ?, ?, ?, ?, 'paid_test_mode')`
    ).run(`pay-${crypto.randomUUID().slice(0, 10)}`, user.id, plan.id, finalAmount, appliedCoupon);

    db.prepare(`UPDATE users SET subscription_plan = ?, subscription_expires_at = ? WHERE id = ?`).run(
      planTier,
      expiresAt,
      user.id
    );

    return NextResponse.json({
      ok: true,
      planName: plan.name_en,
      tier: planTier,
      amountPaid: finalAmount,
      couponApplied: appliedCoupon,
      expiresAt
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Checkout failed." }, { status: 500 });
  }
}
