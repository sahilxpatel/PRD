import { ButtonLink } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-start justify-center px-6">
      <h1 className="font-display text-3xl font-semibold text-[color:var(--color-ink)]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">
        The page you are looking for does not exist.
      </p>
      <ButtonLink href="/" className="mt-6">
        Back to home
      </ButtonLink>
    </div>
  );
}
