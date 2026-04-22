import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = createSupabaseAdminClient();

  const { data: subscriptions, error: subscriptionError } = await admin
    .from("subscriptions")
    .select("user_id, amount_cents")
    .eq("status", "active");

  if (subscriptionError) {
    return NextResponse.json({ error: subscriptionError.message }, { status: 500 });
  }

  const { data: preferences, error: preferenceError } = await admin
    .from("user_charity")
    .select("user_id, contribution_percentage");

  if (preferenceError) {
    return NextResponse.json({ error: preferenceError.message }, { status: 500 });
  }

  const { data: donations, error: donationsError } = await admin
    .from("donations")
    .select("amount_cents");

  if (donationsError) {
    return NextResponse.json({ error: donationsError.message }, { status: 500 });
  }

  const preferenceMap = new Map<string, number>();
  (preferences ?? []).forEach((row) => {
    preferenceMap.set(row.user_id, row.contribution_percentage ?? 0);
  });

  const subscriptionImpactCents = (subscriptions ?? []).reduce((sum, row) => {
    const percentage = preferenceMap.get(row.user_id) ?? 0;
    const amount = row.amount_cents ?? 0;
    return sum + Math.round((amount * percentage) / 100);
  }, 0);

  const donationImpactCents = (donations ?? []).reduce(
    (sum, row) => sum + (row.amount_cents ?? 0),
    0
  );

  return NextResponse.json({
    totalImpactCents: subscriptionImpactCents + donationImpactCents,
    subscriptionImpactCents,
    donationImpactCents,
  });
}
