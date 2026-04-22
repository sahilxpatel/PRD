import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DashboardClient } from "@/modules/auth/components/DashboardClient";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("email, role")
    .eq("id", data.user.id)
    .single();

  return (
    <DashboardClient
      email={profile?.email ?? data.user.email ?? ""}
      role={profile?.role ?? "user"}
    />
  );
}
