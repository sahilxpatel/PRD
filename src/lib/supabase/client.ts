import { createBrowserClient } from "@supabase/ssr";
import { hasSupabaseConfig, publicEnv } from "@/lib/env/public";

export function createSupabaseBrowserClient() {
  if (!hasSupabaseConfig) {
    throw new Error(
      "Supabase env vars missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return createBrowserClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
