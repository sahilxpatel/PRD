"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import type { Score } from "@/types/database";
import type { ScoreInput } from "@/types/domain";

export function ScoreList({
  scores,
  onDelete,
  onUpdate,
  disabled,
}: {
  scores: Score[];
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, input: ScoreInput) => Promise<void>;
  disabled?: boolean;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftScore, setDraftScore] = useState("");
  const [draftDate, setDraftDate] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const startEdit = (score: Score) => {
    setEditingId(score.id);
    setDraftScore(String(score.score));
    setDraftDate(score.date);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraftScore("");
    setDraftDate("");
  };

  const handleUpdate = async (id: string) => {
    setLoadingId(id);
    await onUpdate(id, { score: Number(draftScore), date: draftDate });
    setLoadingId(null);
    cancelEdit();
  };

  return (
    <div className="space-y-3">
      {scores.length === 0 ? (
        <p className="text-sm text-[color:var(--color-ink-muted)]">No scores yet.</p>
      ) : null}
      {scores.map((score) => (
        <div
          key={score.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
        >
          {editingId === score.id ? (
            <div className="flex flex-1 flex-wrap gap-2">
              <Input
                type="number"
                min={1}
                max={45}
                value={draftScore}
                onChange={(event) => setDraftScore(event.target.value)}
                className="w-28"
                disabled={disabled}
              />
              <Input
                type="date"
                value={draftDate}
                onChange={(event) => setDraftDate(event.target.value)}
                className="w-44"
                disabled={disabled}
              />
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold">Score {score.score}</p>
              <p className="text-xs text-[color:var(--color-ink-muted)]">
                {formatDate(score.date)}
              </p>
            </div>
          )}
          <div className="flex items-center gap-2">
            {editingId === score.id ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleUpdate(score.id)}
                  disabled={disabled || loadingId === score.id}
                >
                  Save
                </Button>
                <Button variant="ghost" size="sm" onClick={cancelEdit} disabled={disabled}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => startEdit(score)} disabled={disabled}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(score.id)}
                  disabled={disabled || loadingId === score.id}
                >
                  Delete
                </Button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
