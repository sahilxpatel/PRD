import { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Score } from "@/types/database";
import type { ScoreInput } from "@/types/domain";

const scoreSchema = z.object({
  score: z.number().int().min(1).max(45),
  date: z.string().min(1),
});

function mapScoresError(error: unknown) {
  const message = (error as { message?: string } | null)?.message ?? "";
  if (
    message.includes("Could not find the table 'public.scores' in the schema cache") ||
    message.includes("relation \"public.scores\" does not exist")
  ) {
    return new Error(
      "Database setup incomplete: run the SQL in supabase/schema.sql in your Supabase SQL editor, then refresh."
    );
  }
  return error as Error;
}

export async function listScores() {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return [];
  }

  const { data, error } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("date", { ascending: false });

  if (error) {
    throw mapScoresError(error);
  }

  return (data ?? []) as Score[];
}

export async function createScore(input: ScoreInput) {
  const supabase = createSupabaseBrowserClient();
  const validated = scoreSchema.parse(input);

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    throw new Error("Not signed in");
  }

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", userData.user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (subscription?.status !== "active") {
    throw new Error("Active membership required to add scores.");
  }

  const { data, error } = await supabase
    .from("scores")
    .insert({
      user_id: userData.user.id,
      score: validated.score,
      date: validated.date,
    })
    .select("*")
    .single();

  if (error) {
    throw mapScoresError(error);
  }

  return data as Score;
}

export async function updateScore(id: string, input: ScoreInput) {
  const supabase = createSupabaseBrowserClient();
  const validated = scoreSchema.parse(input);

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    throw new Error("Not signed in");
  }

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", userData.user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (subscription?.status !== "active") {
    throw new Error("Active membership required to update scores.");
  }

  const { data, error } = await supabase
    .from("scores")
    .update({
      score: validated.score,
      date: validated.date,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw mapScoresError(error);
  }

  return data as Score;
}

export async function deleteScore(id: string) {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    throw new Error("Not signed in");
  }

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", userData.user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (subscription?.status !== "active") {
    throw new Error("Active membership required to delete scores.");
  }

  const { error } = await supabase.from("scores").delete().eq("id", id);

  if (error) {
    throw mapScoresError(error);
  }
}
