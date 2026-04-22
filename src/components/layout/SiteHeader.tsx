import Link from "next/link";
import { BRAND_NAME } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/button";
import { SignOutButton } from "@/components/layout/SignOutButton";
import { hasSupabaseConfig } from "@/lib/env/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  let isSignedIn = false;

  if (hasSupabaseConfig) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data } = await supabase.auth.getUser();
      isSignedIn = Boolean(data.user);
    } catch {
      isSignedIn = false;
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/40 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight">
          {BRAND_NAME}
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-[color:var(--color-ink-muted)]">
          <Link href="/charities" className="transition hover:text-[color:var(--color-ink)]">
            Charities
          </Link>
          <Link href="/dashboard" className="transition hover:text-[color:var(--color-ink)]">
            Dashboard
          </Link>
          {isSignedIn ? (
            <SignOutButton />
          ) : (
            <ButtonLink href="/login" variant="secondary" size="sm">
              Log in
            </ButtonLink>
          )}
          <ButtonLink href="/signup" size="sm">
            Subscribe
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
