"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";

type ScoreRow = {
  id: string;
  score: number;
  date: string;
  users?: { email: string } | null;
};

export function AdminScoreManager() {
  const [scores, setScores] = useState<ScoreRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftScore, setDraftScore] = useState("");
  const [draftDate, setDraftDate] = useState("");

  const load = async (search?: string) => {
    setLoading(true);
    const url = search ? `/api/admin/scores?q=${encodeURIComponent(search)}` : "/api/admin/scores";
    const response = await fetch(url);
    const payload = (await response.json()) as ScoreRow[];
    setScores(payload);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const startEdit = (row: ScoreRow) => {
    setEditingId(row.id);
    setDraftScore(String(row.score));
    setDraftDate(row.date);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraftScore("");
    setDraftDate("");
  };

  const saveEdit = async (id: string) => {
    await fetch("/api/admin/scores", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, score: Number(draftScore), date: draftDate }),
    });
    await load(query);
    cancelEdit();
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/admin/scores", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load(query);
  };

  return (
    <Card className="lg:col-span-2">
      <CardTitle>Score management</CardTitle>
      <CardDescription className="mt-1">Search and edit player score history.</CardDescription>
      <CardContent>
        <div className="flex flex-wrap gap-3">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by user email"
          />
          <Button variant="secondary" onClick={() => load(query)} disabled={loading}>
            Search
          </Button>
        </div>
        <div className="mt-4 space-y-3">
          {loading ? <p className="text-sm text-[color:var(--color-ink-muted)]">Loading scores.</p> : null}
          {scores.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
            >
              {editingId === row.id ? (
                <div className="flex flex-1 flex-wrap gap-2">
                  <Input
                    type="number"
                    min={1}
                    max={45}
                    value={draftScore}
                    onChange={(event) => setDraftScore(event.target.value)}
                    className="w-24"
                  />
                  <Input
                    type="date"
                    value={draftDate}
                    onChange={(event) => setDraftDate(event.target.value)}
                    className="w-44"
                  />
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold">{row.users?.email ?? "Unknown user"}</p>
                  <p className="text-xs text-[color:var(--color-ink-muted)]">
                    Score {row.score} · {formatDate(row.date)}
                  </p>
                </div>
              )}
              <div className="flex items-center gap-2">
                {editingId === row.id ? (
                  <>
                    <Button variant="secondary" size="sm" onClick={() => saveEdit(row.id)}>
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" onClick={cancelEdit}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => startEdit(row)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)}>
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
