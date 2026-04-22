import Link from "next/link";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { Charity } from "@/types/database";

export function CharityCard({ charity }: { charity: Charity }) {
  return (
    <Link href={`/charities/${charity.id}`} className="block h-full">
      <Card className="flex h-full flex-col">
        {charity.image ? (
          <img
            src={charity.image}
            alt={charity.name}
            className="mb-4 h-36 w-full rounded-2xl object-cover"
          />
        ) : null}
        <CardTitle>{charity.name}</CardTitle>
        <CardDescription className="mt-3 flex-1">{charity.description}</CardDescription>
        {charity.is_featured ? (
          <span className="mt-4 inline-flex w-fit rounded-full bg-[color:var(--color-accent)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--color-ink)]">
            Featured
          </span>
        ) : null}
      </Card>
    </Link>
  );
}
