"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import type { Winner } from "@/types/database";

type WinnerWithMeta = Winner & {
  users?: { email: string } | null;
  draws?: { month: string } | null;
  proof_signed_url?: string | null;
};

export function AdminWinnerReview() {
  const [winners, setWinners] = useState<WinnerWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const statusBadgeBase =
    "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]";

  const statusBadgeStyle = (status: Winner["status"]) => {
    switch (status) {
      case "approved":
        return "border-emerald-400/40 bg-emerald-500/10 text-emerald-200";
      case "rejected":
        return "border-rose-400/40 bg-rose-500/10 text-rose-200";
      default:
        return "border-amber-400/40 bg-amber-500/10 text-amber-200";
    }
  };

  const payoutBadgeStyle = (status: Winner["payout_status"]) => {
    return status === "paid"
      ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
      : "border-sky-400/40 bg-sky-500/10 text-sky-200";
  };

  const load = async () => {
    setLoading(true);
    const response = await fetch("/api/admin/winners");
    const payload = (await response.json()) as WinnerWithMeta[];
    setWinners(payload);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;

    fetch("/api/admin/winners", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload: WinnerWithMeta[]) => {
        if (!active) {
          return;
        }
        setWinners(payload);
        setLoading(false);
      })
      .catch(() => {
        if (!active) {
          return;
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateWinner = async (winnerId: string, payload: Partial<Winner>) => {
    setUpdatingId(winnerId);
    try {
      await fetch("/api/admin/winners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: winnerId, ...payload }),
      });
      await load();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Card>
      <CardTitle>Winner verification</CardTitle>
      <CardDescription className="mt-1">
        Review uploaded proof and approve payouts.
      </CardDescription>
      <CardContent>
        {loading ? <p className="text-sm text-[color:var(--color-ink-muted)]">Loading winners.</p> : null}
        <div className="mt-3 space-y-3">
          {winners.length === 0 ? (
            <p className="text-sm text-[color:var(--color-ink-muted)]">No winners to review yet.</p>
          ) : null}
          {winners.map((winner) => {
            const canApprove = winner.status !== "approved" && updatingId !== winner.id;
            const canReject = winner.status !== "rejected" && updatingId !== winner.id;
            const canMarkPaid =
              winner.status === "approved" && winner.payout_status !== "paid" && updatingId !== winner.id;

            return (
            <div
              key={winner.id}
              className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-[color:var(--color-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            >
              <p className="text-sm font-semibold">{winner.users?.email ?? "Unknown user"}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[color:var(--color-ink-muted)]">
                <span>Draw {winner.draws?.month ?? ""}</span>
                <span className={`${statusBadgeBase} ${statusBadgeStyle(winner.status)}`}>
                  {winner.status}
                </span>
                <span className={`${statusBadgeBase} ${payoutBadgeStyle(winner.payout_status)}`}>
                  {winner.payout_status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => updateWinner(winner.id, { status: "approved" })}
                  disabled={!canApprove}
                >
                  Approve
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => updateWinner(winner.id, { status: "rejected" })}
                  disabled={!canReject}
                >
                  Reject
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateWinner(winner.id, { payout_status: "paid" })}
                  disabled={!canMarkPaid}
                >
                  Mark paid
                </Button>
              </div>
              <div className="mt-3">
                {winner.proof_signed_url ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      className="text-xs font-semibold text-[color:var(--color-ink)] underline"
                      href={winner.proof_signed_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View proof
                    </a>
                    <img
                      src={winner.proof_signed_url}
                      alt="Winner proof"
                      className="h-20 w-20 rounded-xl border border-white/10 object-cover"
                    />
                  </div>
                ) : (
                  <p className="text-xs text-[color:var(--color-ink-muted)]">No proof uploaded.</p>
                )}
              </div>
            </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
