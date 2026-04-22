"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ScoreInput } from "@/types/domain";

export function ScoreForm({
  onSubmit,
  disabled,
}: {
  onSubmit: (input: ScoreInput) => Promise<void>;
  disabled?: boolean;
}) {
  const [score, setScore] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsedScore = Number(score);
    if (!parsedScore || parsedScore < 1 || parsedScore > 45) {
      setError("Score must be between 1 and 45.");
      return;
    }

    if (!date) {
      setError("Please choose a date.");
      return;
    }

    setLoading(true);
    try {
      await onSubmit({ score: parsedScore, date });
      setScore("");
      setDate("");
    } catch (submitError) {
      setError((submitError as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Score</Label>
          <Input
            type="number"
            min={1}
            max={45}
            value={score}
            onChange={(event) => setScore(event.target.value)}
            placeholder="34"
            disabled={disabled || loading}
          />
        </div>
        <div className="space-y-2">
          <Label>Date</Label>
          <Input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            disabled={disabled || loading}
          />
        </div>
      </div>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <Button type="submit" disabled={disabled || loading}>
        {loading ? "Saving" : "Add score"}
      </Button>
    </form>
  );
}
