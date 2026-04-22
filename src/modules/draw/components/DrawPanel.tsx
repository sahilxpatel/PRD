"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { getLatestDraw, getUserDrawResults } from "@/services/draws";
import type { Draw, DrawResult } from "@/types/database";

export function DrawPanel() {
  const [draw, setDraw] = useState<Draw | null>(null);
  const [results, setResults] = useState<(DrawResult & { draws: { month: string; numbers: number[] } })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [latest, drawResults] = await Promise.all([
        getLatestDraw(),
        getUserDrawResults(),
      ]);
      setDraw(latest);
      setResults(drawResults);
      setLoading(false);
    };

    load().catch(() => setLoading(false));
  }, []);

  return (
    <Card>
      <CardTitle>Draw activity</CardTitle>
      <CardDescription className="mt-1">
        Track the latest draw and how your scores matched.
      </CardDescription>
      <CardContent>
        {loading ? <p className="text-sm text-[color:var(--color-ink-muted)]">Loading draw data.</p> : null}
        {draw ? (
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--color-ink-muted)]">
              Latest draw · {formatDate(draw.month)}
            </p>
            <p className="mt-2 font-display text-xl font-semibold">
              {draw.numbers.join(" · ")}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--color-ink-muted)]">No draw published yet.</p>
        )}
        <div className="mt-4 space-y-2">
          {results.slice(0, 3).map((result) => (
            <div key={result.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--color-ink-muted)]">
                {formatDate(result.draws.month)}
              </p>
              <p className="mt-1 text-sm font-semibold">
                Match {result.match_count} · {result.draws.numbers.join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
