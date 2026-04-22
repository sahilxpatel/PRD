"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { getWinningsSummary, listWinnings, uploadWinnerProof } from "@/services/winners";
import type { Winner } from "@/types/database";

export function WinningsPanel() {
  const [winnings, setWinnings] = useState<(Winner & { draws: { month: string; numbers: number[] } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [summary, setSummary] = useState<{
    totalWonCents: number;
    payoutStatus: { pending: number; paid: number };
    approvalStatus: { pending: number; approved: number; rejected: number };
  } | null>(null);

  const load = async () => {
    setLoading(true);
    const [data, summaryData] = await Promise.all([
      listWinnings(),
      getWinningsSummary(),
    ]);
    setWinnings(data);
    setSummary(summaryData);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;

    Promise.all([listWinnings(), getWinningsSummary()])
      .then(([data, summaryData]) => {
        if (!active) {
          return;
        }
        setWinnings(data);
        setSummary(summaryData);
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

  const handleUpload = async (drawId: string, status: Winner["status"]) => {
    const file = selectedFiles[drawId];
    if (!file) {
      return;
    }

    setUploadingId(drawId);
    setUploadError(null);

    try {
      const nextStatus = status === "approved" ? "approved" : "pending";
      await uploadWinnerProof(drawId, file, nextStatus);
      await load();
      setSelectedFiles((prev) => ({ ...prev, [drawId]: null }));
    } catch (error) {
      setUploadError((error as Error).message || "Upload failed");
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <Card>
      <CardTitle>Winnings</CardTitle>
      <CardDescription className="mt-1">
        Upload proof when you are confirmed as a winner.
      </CardDescription>
      <CardContent>
        {loading ? <p className="text-sm text-[color:var(--color-ink-muted)]">Loading winnings.</p> : null}
        {summary ? (
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--color-ink-muted)]">
              Winnings overview
            </p>
            <p className="mt-2 text-sm font-semibold">
              Total won {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
              }).format(summary.totalWonCents / 100)}
            </p>
            <p className="mt-1 text-xs text-[color:var(--color-ink-muted)]">
              Approved {summary.approvalStatus.approved} · Pending {summary.approvalStatus.pending} · Rejected {summary.approvalStatus.rejected}
            </p>
            <p className="text-xs text-[color:var(--color-ink-muted)]">
              Paid {summary.payoutStatus.paid} · Unpaid {summary.payoutStatus.pending}
            </p>
          </div>
        ) : null}
        {winnings.length === 0 ? (
          <p className="mt-3 text-sm text-[color:var(--color-ink-muted)]">No winnings yet.</p>
        ) : null}
        {uploadError ? <p className="mt-3 text-sm text-red-400">{uploadError}</p> : null}
        <div className="mt-3 space-y-3">
          {winnings.map((winner) => {
            const selectedFile = selectedFiles[winner.draw_id];
            const isUploading = uploadingId === winner.draw_id;
            const isPaid = winner.payout_status === "paid";
            const hasFile = Boolean(selectedFile);

            return (
            <div key={winner.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--color-ink-muted)]">
                {formatDate(winner.draws.month)} · Status {winner.status}
              </p>
              <p className="mt-1 text-sm font-semibold">
                Numbers {winner.draws.numbers.join(" · ")}
              </p>
              {winner.proof_url ? (
                <p className="mt-2 text-xs text-emerald-200/80">Proof uploaded.</p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input
                  key={`${winner.draw_id}-${selectedFile?.name ?? "empty"}`}
                  type="file"
                  accept="image/*"
                  ref={(node) => {
                    fileInputRefs.current[winner.draw_id] = node;
                  }}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    setSelectedFiles((prev) => ({ ...prev, [winner.draw_id]: file ?? null }));
                  }}
                  disabled={isUploading}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (!hasFile) {
                      fileInputRefs.current[winner.draw_id]?.click();
                      return;
                    }

                    handleUpload(winner.draw_id, winner.status).catch(() => null);
                  }}
                  disabled={isUploading}
                >
                  {isUploading ? "Uploading" : winner.proof_url ? "Upload new proof" : "Upload proof"}
                </Button>
                {selectedFile ? (
                  <span className="text-xs text-[color:var(--color-ink-muted)]">
                    {selectedFile.name}
                  </span>
                ) : null}
                {isPaid ? (
                  <span className="text-xs text-[color:var(--color-ink-muted)]">Payout complete.</span>
                ) : null}
              </div>
            </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
