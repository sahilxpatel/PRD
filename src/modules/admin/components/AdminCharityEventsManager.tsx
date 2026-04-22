"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Charity } from "@/types/database";

type CharityEventRow = {
  id: string;
  charity_id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  location: string | null;
  charities?: { name: string } | null;
};

export function AdminCharityEventsManager({ charities }: { charities: Charity[] }) {
  const [events, setEvents] = useState<CharityEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [charityId, setCharityId] = useState(charities[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");

  const load = async () => {
    setLoading(true);
    const response = await fetch("/api/admin/charity-events");
    const payload = (await response.json()) as CharityEventRow[];
    setEvents(payload);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!charityId || !title) {
      return;
    }

    await fetch("/api/admin/charity-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        charity_id: charityId,
        title,
        description: description || null,
        event_date: eventDate || null,
        location: location || null,
      }),
    });
    setTitle("");
    setDescription("");
    setEventDate("");
    setLocation("");
    await load();
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/admin/charity-events", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load();
  };

  return (
    <Card className="lg:col-span-2">
      <CardTitle>Charity events</CardTitle>
      <CardDescription className="mt-1">Add upcoming events and public campaigns.</CardDescription>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            className="h-11 w-full rounded-2xl border border-white/20 bg-white/10 px-4 text-sm text-white"
            value={charityId}
            onChange={(event) => setCharityId(event.target.value)}
          >
            {charities.map((charity) => (
              <option key={charity.id} value={charity.id} className="bg-[#0a0a0a] text-white">
                {charity.name}
              </option>
            ))}
          </select>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Event title"
          />
        </div>
        <div className="mt-3">
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Event description"
          />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Input
            type="date"
            value={eventDate}
            onChange={(event) => setEventDate(event.target.value)}
          />
          <Input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Location"
          />
        </div>
        <Button className="mt-4" onClick={handleCreate} disabled={loading}>
          {loading ? "Saving" : "Add event"}
        </Button>
        <div className="mt-6 space-y-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold">{event.title}</p>
                <p className="text-xs text-[color:var(--color-ink-muted)]">
                  {event.charities?.name ?? "Unknown charity"}
                  {event.event_date ? ` · ${event.event_date}` : ""}
                  {event.location ? ` · ${event.location}` : ""}
                </p>
                {event.description ? (
                  <p className="mt-1 text-xs text-[color:var(--color-ink-muted)]">{event.description}</p>
                ) : null}
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(event.id)}>
                Delete
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
