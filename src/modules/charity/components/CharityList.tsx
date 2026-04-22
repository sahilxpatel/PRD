"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { CharityCard } from "@/modules/charity/components/CharityCard";
import type { Charity } from "@/types/database";

export function CharityList({ charities }: { charities: Charity[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    if (!lower) {
      return charities;
    }

    return charities.filter((charity) => {
      return (
        charity.name.toLowerCase().includes(lower) ||
        charity.description.toLowerCase().includes(lower)
      );
    });
  }, [charities, query]);

  return (
    <div className="space-y-6">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search charities"
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((charity) => (
          <CharityCard key={charity.id} charity={charity} />
        ))}
      </div>
    </div>
  );
}
