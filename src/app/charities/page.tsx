import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CharityList } from "@/modules/charity/components/CharityList";
import type { Charity } from "@/types/database";

export default async function CharitiesPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("charities")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true });

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-[color:var(--color-ink)] sm:text-4xl">
        Charity directory
      </h1>
      <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">
        Browse the organizations supported by the community.
      </p>
      <div className="mt-8">
        <CharityList charities={(data ?? []) as Charity[]} />
      </div>
    </div>
  );
}
