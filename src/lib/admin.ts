import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return { ok: false, status: 401, error: "Unauthorized" } as const;
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("users")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profile?.role !== "admin") {
    return { ok: false, status: 403, error: "Forbidden" } as const;
  }

  return { ok: true, admin, userId: data.user.id } as const;
}
