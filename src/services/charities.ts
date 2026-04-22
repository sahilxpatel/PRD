import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Charity, UserCharity } from "@/types/database";

export async function listCharities() {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("charities")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as Charity[];
}

export async function getCharityById(id: string) {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("charities")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data as Charity;
}

export async function getUserCharity() {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return null;
  }

  const { data, error } = await supabase
    .from("user_charity")
    .select("*, charities (*)")
    .eq("user_id", userData.user.id)
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data as (UserCharity & { charities: Charity }) | null;
}

export async function setUserCharity(charityId: string, contributionPercentage: number) {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Not signed in");
  }

  const { data, error } = await supabase
    .from("user_charity")
    .upsert(
      {
        user_id: userData.user.id,
        charity_id: charityId,
        contribution_percentage: contributionPercentage,
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data as UserCharity;
}
