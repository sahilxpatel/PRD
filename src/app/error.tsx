"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-start justify-center px-6">
      <h1 className="font-display text-3xl font-semibold text-[color:var(--color-ink)]">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">{error.message}</p>
      <Button className="mt-6" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
