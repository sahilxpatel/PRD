import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function DashboardShell({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-6 py-10", className)}>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-[color:var(--color-ink)] sm:text-4xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">{subtitle}</p>
        ) : null}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">{children}</div>
    </div>
  );
}
