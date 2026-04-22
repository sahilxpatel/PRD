import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { clamp } from "@/lib/utils";

export async function signInWithPassword(email: string, password: string) {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function signUpWithPassword(options: {
  email: string;
  password: string;
  charityId?: string;
  contributionPercentage?: number;
}) {
  const supabase = createSupabaseBrowserClient();
  const { email, password, charityId, contributionPercentage } = options;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  if (data.user && charityId && contributionPercentage) {
    const contribution = clamp(contributionPercentage, 10, 100);
    await supabase.from("user_charity").upsert(
      {
        user_id: data.user.id,
        charity_id: charityId,
        contribution_percentage: contribution,
      },
      { onConflict: "user_id" }
    );
  }

  return data;
}

export async function signOut() {
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}
