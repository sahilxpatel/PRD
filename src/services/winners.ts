import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Winner } from "@/types/database";

export async function listWinnings() {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return [];
  }

  const { data, error } = await supabase
    .from("winners")
    .select("*, draws (month, numbers)")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as (Winner & { draws: { month: string; numbers: number[] } })[];
}

export async function getWinningsSummary() {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return {
      totalWonCents: 0,
      payoutStatus: { pending: 0, paid: 0 },
      approvalStatus: { pending: 0, approved: 0, rejected: 0 },
    };
  }

  const [drawResultsResponse, winnersResponse] = await Promise.all([
    supabase.from("draw_results").select("winnings_cents").eq("user_id", userData.user.id),
    supabase.from("winners").select("status, payout_status").eq("user_id", userData.user.id),
  ]);

  if (drawResultsResponse.error) {
    throw drawResultsResponse.error;
  }

  if (winnersResponse.error) {
    throw winnersResponse.error;
  }

  const totalWonCents = (drawResultsResponse.data ?? []).reduce(
    (sum, row) => sum + (row.winnings_cents ?? 0),
    0
  );

  const payoutStatus = { pending: 0, paid: 0 };
  const approvalStatus = { pending: 0, approved: 0, rejected: 0 };

  (winnersResponse.data ?? []).forEach((row) => {
    if (row.payout_status === "paid") {
      payoutStatus.paid += 1;
    } else {
      payoutStatus.pending += 1;
    }

    if (row.status === "approved") {
      approvalStatus.approved += 1;
    } else if (row.status === "rejected") {
      approvalStatus.rejected += 1;
    } else {
      approvalStatus.pending += 1;
    }
  });

  return { totalWonCents, payoutStatus, approvalStatus };
}

export async function uploadWinnerProof(
  drawId: string,
  file: File,
  status: Winner["status"] = "pending"
) {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Not signed in");
  }

  const extension = file.name.split(".").pop() ?? "jpg";
  const path = `${userData.user.id}/${drawId}-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase
    .storage
    .from("winner-proofs")
    .upload(path, file, { upsert: true });

  if (uploadError) {
    throw uploadError;
  }

  const { error: updateError } = await supabase
    .from("winners")
    .update({ proof_url: path, status })
    .eq("user_id", userData.user.id)
    .eq("draw_id", drawId);

  if (updateError) {
    throw updateError;
  }

  return path;
}
