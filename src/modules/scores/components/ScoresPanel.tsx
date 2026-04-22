"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { ScoreForm } from "@/modules/scores/components/ScoreForm";
import { ScoreList } from "@/modules/scores/components/ScoreList";
import { createScore, deleteScore, listScores, updateScore } from "@/services/scores";
import type { Score } from "@/types/database";
import type { ScoreInput } from "@/types/domain";

export function ScoresPanel({ isActive }: { isActive: boolean }) {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadScores = async () => {
    setLoading(true);
    try {
      const data = await listScores();
      setScores(data);
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    listScores()
      .then((data) => {
        if (!active) {
          return;
        }
        setScores(data);
        setLoading(false);
      })
      .catch((loadError) => {
        if (!active) {
          return;
        }
        setError((loadError as Error).message);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (input: ScoreInput) => {
    await createScore(input);
    await loadScores();
  };

  const handleUpdate = async (id: string, input: ScoreInput) => {
    await updateScore(id, input);
    await loadScores();
  };

  const handleDelete = async (id: string) => {
    await deleteScore(id);
    await loadScores();
  };

  return (
    <Card className="lg:col-span-2">
      <CardTitle>Score tracking</CardTitle>
      <CardDescription className="mt-1">
        Add up to five of your latest rounds. The oldest score is automatically replaced.
      </CardDescription>
      <CardContent>
        {!isActive ? (
          <p className="rounded-2xl border border-[color:var(--color-accent)]/20 bg-[color:var(--color-accent)]/10 px-4 py-3 text-sm text-[color:var(--color-ink)]">
            Activate your membership to add or edit scores.
          </p>
        ) : null}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
        <div className="mt-4">
          <ScoreForm onSubmit={handleCreate} disabled={!isActive || loading} />
        </div>
        <div className="mt-6">
          <ScoreList
            scores={scores}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
            disabled={!isActive || loading}
          />
        </div>
      </CardContent>
    </Card>
  );
}
