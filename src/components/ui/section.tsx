import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Section({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cn("py-16 sm:py-20", className)} {...props} />;
}

export function SectionHeading({
  title,
  description,
  className,
}: {
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="font-display text-3xl font-semibold text-[color:var(--color-ink)] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-base text-[color:var(--color-ink-muted)]">{description}</p>
    </div>
  );
}
