import { redirect } from "next/navigation";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminDashboard } from "@/modules/admin/components/AdminDashboard";
import type { Charity } from "@/types/database";

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/login");
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("users")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const [
    usersCount,
    activeSubscriptionsCount,
    charitySelectionsCount,
    pendingWinnersCount,
    subscriptionAmounts,
    charities,
    publishedDrawsCount,
    totalWinnersCount,
    drawPayouts,
    charityPreferences,
    donations,
  ] = await Promise.all([
    admin.from("users").select("id", { count: "exact", head: true }),
    admin
      .from("subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    admin.from("user_charity").select("user_id", { count: "exact", head: true }),
    admin.from("winners").select("id", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("subscriptions").select("user_id, amount_cents").eq("status", "active"),
    admin.from("charities").select("*").order("is_featured", { ascending: false }),
    admin.from("draws").select("id", { count: "exact", head: true }).eq("status", "published"),
    admin.from("winners").select("id", { count: "exact", head: true }),
    admin.from("draw_results").select("winnings_cents"),
    admin.from("user_charity").select("user_id, contribution_percentage, charity_id, charities (name)"),
    admin.from("donations").select("amount_cents, charity_id, charities (name)"),
  ]);

  const prizePoolCents = (subscriptionAmounts.data ?? []).reduce((sum, row) => {
    return sum + (row.amount_cents ?? 0);
  }, 0);

  const subscriptionMap = new Map<string, number>();
  (subscriptionAmounts.data ?? []).forEach((row) => {
    if (row.user_id) {
      subscriptionMap.set(row.user_id, row.amount_cents ?? 0);
    }
  });

  const preferenceRows = (charityPreferences.data ?? []) as Array<{
    user_id: string;
    contribution_percentage: number | null;
    charity_id: string;
    charities?: { name: string } | { name: string }[] | null;
  }>;

  const donationRows = (donations.data ?? []) as Array<{
    charity_id: string;
    amount_cents: number | null;
    charities?: { name: string } | { name: string }[] | null;
  }>;

  const preferenceMap = new Map<string, number>();
  const charityImpactMap = new Map<string, { name: string; totalCents: number }>();
  preferenceRows.forEach((row) => {
    preferenceMap.set(row.user_id, row.contribution_percentage ?? 0);

    const amount = subscriptionMap.get(row.user_id) ?? 0;
    const contribution = Math.round((amount * (row.contribution_percentage ?? 0)) / 100);
    const charityName =
      (Array.isArray(row.charities) ? row.charities[0]?.name : row.charities?.name) ??
      "Unknown charity";
    const current = charityImpactMap.get(row.charity_id) ?? { name: charityName, totalCents: 0 };
    charityImpactMap.set(row.charity_id, {
      name: current.name,
      totalCents: current.totalCents + contribution,
    });
  });

  const subscriptionImpactCents = Array.from(charityImpactMap.values()).reduce(
    (sum, row) => sum + row.totalCents,
    0
  );

  const donationImpactCents = donationRows.reduce((sum, row) => {
    const amount = row.amount_cents ?? 0;
    const charityName =
      (Array.isArray(row.charities) ? row.charities[0]?.name : row.charities?.name) ??
      "Unknown charity";
    const current = charityImpactMap.get(row.charity_id) ?? { name: charityName, totalCents: 0 };
    charityImpactMap.set(row.charity_id, {
      name: current.name,
      totalCents: current.totalCents + amount,
    });
    return sum + amount;
  }, 0);

  const charityImpact = Array.from(charityImpactMap.values()).sort(
    (a, b) => b.totalCents - a.totalCents
  );

  const totalPayoutsCents = (drawPayouts.data ?? []).reduce(
    (sum, row) => sum + (row.winnings_cents ?? 0),
    0
  );

  return (
    <AdminDashboard
      stats={{
        totalUsers: usersCount.count ?? 0,
        activeSubscriptions: activeSubscriptionsCount.count ?? 0,
        prizePoolCents,
        charitySelections: charitySelectionsCount.count ?? 0,
        pendingWinners: pendingWinnersCount.count ?? 0,
        totalImpactCents: subscriptionImpactCents + donationImpactCents,
        totalPayoutsCents,
        publishedDraws: publishedDrawsCount.count ?? 0,
        totalWinners: totalWinnersCount.count ?? 0,
      }}
      charities={(charities.data ?? []) as Charity[]}
      charityImpact={charityImpact}
    />
  );
}
