import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Draw, DrawResult } from "@/types/database";

export async function getLatestDraw() {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("draws")
    .select("*")
    .eq("status", "published")
    .order("month", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as Draw | null;
}

export async function getUserDrawResults() {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return [];
  }

  const { data, error } = await supabase
    .from("draw_results")
    .select("*, draws (month, numbers)")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as (DrawResult & { draws: Pick<Draw, "month" | "numbers"> })[];
}
