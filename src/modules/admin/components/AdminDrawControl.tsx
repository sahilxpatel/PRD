"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import type { DrawRunResult } from "@/types/domain";
import { formatCurrency } from "@/lib/utils";

export function AdminDrawControl() {
  const [mode, setMode] = useState<"random" | "algorithmic">("random");
  const [algorithm, setAlgorithm] = useState<"most" | "least">("most");
  const [publish, setPublish] = useState(false);
  const [result, setResult] = useState<DrawRunResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runDraw = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/draws/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, algorithm, publish }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload?.error ?? "Unable to run draw");
      }

      const payload = (await response.json()) as DrawRunResult;
      setResult(payload);
    } catch (drawError) {
      setError((drawError as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardTitle>Draw control</CardTitle>
      <CardDescription className="mt-1">
        Run random or algorithmic draws, and publish when ready.
      </CardDescription>
      <CardContent>
        <div className="space-y-3">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-[0.2em]">Mode</label>
            <select
              className="h-11 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-sm [&>option]:bg-[#0a0a0a]"
              value={mode}
              onChange={(event) => setMode(event.target.value as "random" | "algorithmic")}
            >
              <option value="random">Random draw</option>
              <option value="algorithmic">Algorithmic draw</option>
            </select>
          </div>
          {mode === "algorithmic" ? (
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.2em]">Algorithm</label>
              <select
                className="h-11 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-sm [&>option]:bg-[#0a0a0a]"
                value={algorithm}
                onChange={(event) => setAlgorithm(event.target.value as "most" | "least")}
              >
                <option value="most">Most frequent scores</option>
                <option value="least">Least frequent scores</option>
              </select>
            </div>
          ) : null}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={publish}
              onChange={(event) => setPublish(event.target.checked)}
            />
            Publish results immediately
          </label>
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <Button onClick={runDraw} disabled={loading}>
            {loading ? "Running" : publish ? "Run and publish" : "Run simulation"}
          </Button>
          {result ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--color-ink-muted)]">
                Latest run
              </p>
              <p className="mt-2 font-semibold">{result.numbers.join(" · ")}</p>
              <p className="mt-1 text-xs text-[color:var(--color-ink-muted)]">
                {result.is_simulation ? "Simulation" : "Published"} · Mode {result.mode}
                {result.algorithm ? ` (${result.algorithm})` : ""} · Status {result.status}
              </p>
              <div className="mt-3 space-y-1 text-xs text-[color:var(--color-ink-muted)]">
                <p>
                  Winners · 5-match {result.winners.match5} · 4-match {result.winners.match4} · 3-match {result.winners.match3}
                </p>
                <p>
                  Payouts · 5-match {formatCurrency(result.payouts.match5)} · 4-match {formatCurrency(result.payouts.match4)} · 3-match {formatCurrency(result.payouts.match3)}
                </p>
                <p>
                  Pool {formatCurrency(result.total_pool_cents)} · Rollover {formatCurrency(result.rollover_cents)}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
