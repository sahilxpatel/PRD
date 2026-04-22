import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type DonationInput = {
  charityId: string;
  amountCents: number;
  message?: string | null;
};

export async function createDonation(input: DonationInput) {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Not signed in");
  }

  const { data, error } = await supabase
    .from("donations")
    .insert({
      user_id: userData.user.id,
      charity_id: input.charityId,
      amount_cents: input.amountCents,
      message: input.message ?? null,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
