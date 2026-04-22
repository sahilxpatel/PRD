"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { listCharities, getUserCharity, setUserCharity } from "@/services/charities";
import type { Charity } from "@/types/database";

export function CharityPanel() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [percentage, setPercentage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const [list, current] = await Promise.all([listCharities(), getUserCharity()]);
      setCharities(list);
      setSelectedId(
        current?.charity_id ? String(current.charity_id) : list[0]?.id ? String(list[0].id) : ""
      );
      setPercentage(current?.contribution_percentage ?? 10);
      setLoading(false);
    };

    load().catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!selectedId) {
      return;
    }

    setMessage(null);
    await setUserCharity(selectedId, percentage);
    setMessage("Charity preference updated.");
  };

  return (
    <Card>
      <CardTitle>Charity focus</CardTitle>
      <CardDescription className="mt-1">
        Pick the organization that should receive your contribution share.
      </CardDescription>
      <CardContent>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Charity</Label>
            <select
              className="h-11 w-full rounded-2xl border border-white/20 bg-white/10 px-4 text-sm text-white focus:border-[color:var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent-soft)] backdrop-blur-sm"
              value={selectedId ?? ""}
              onChange={(event) => setSelectedId(String(event.target.value))}
              disabled={loading}
            >
              <option value="" disabled className="bg-[#0a0a0a] text-white">Select a charity</option>
              {charities.map((charity) => (
                <option key={charity.id} value={String(charity.id)} className="bg-[#0a0a0a] text-white">
                  {charity.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Contribution percentage</Label>
            <Input
              type="number"
              min={10}
              max={100}
              value={percentage}
              onChange={(event) => setPercentage(Number(event.target.value))}
              disabled={loading}
            />
          </div>
          {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
          <Button onClick={handleSave} disabled={loading}>
            Save preference
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
