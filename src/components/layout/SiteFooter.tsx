import { BRAND_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/40 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 px-6 py-8 text-sm text-[color:var(--color-ink-muted)] sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-base text-[color:var(--color-ink)]">{BRAND_NAME}</p>
          <p>Score tracking, shared wins, and measurable charity impact.</p>
        </div>
        <p className="text-xs uppercase tracking-[0.2em]">Built for modern members</p>
      </div>
    </footer>
  );
}
