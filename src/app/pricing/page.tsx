import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getDb, toPlain } from "@/lib/db";
import { PricingClient } from "@/components/PricingClient";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getCurrentUser();
  const plans = toPlain(
    getDb()
      .prepare(`SELECT * FROM subscription_plans WHERE is_active = 1 ORDER BY price_inr ASC`)
      .all() as Array<{
      id: string;
      slug: string;
      name_en: string;
      billing_cycle: string;
      price_inr: number;
      features_json: string;
    }>
  );

  return (
    <PricingClient
      plans={plans}
      currentPlan={user?.subscriptionPlan || "free"}
      isSignedIn={Boolean(user)}
    />
  );
}
