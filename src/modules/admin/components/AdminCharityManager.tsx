"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Charity } from "@/types/database";

export function AdminCharityManager({
  initialCharities,
}: {
  initialCharities: Charity[];
}) {
  const [charities, setCharities] = useState(initialCharities);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [featured, setFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");

  const refresh = async () => {
    const response = await fetch("/api/admin/charities");
    const payload = (await response.json()) as Charity[];
    setCharities(payload);
  };

  const handleCreate = async () => {
    setLoading(true);
    await fetch("/api/admin/charities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, image: image || null, is_featured: featured }),
    });
    setName("");
    setDescription("");
    setImage("");
    setFeatured(false);
    await refresh();
    setLoading(false);
  };

  const startEdit = (charity: Charity) => {
    setEditingId(charity.id);
    setEditName(charity.name);
    setEditDescription(charity.description);
    setEditImage(charity.image ?? "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
    setEditImage("");
  };

  const saveEdit = async (charityId: string) => {
    await fetch(`/api/admin/charities/${charityId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        description: editDescription,
        image: editImage || null,
      }),
    });
    await refresh();
    cancelEdit();
  };

  const toggleFeatured = async (charity: Charity) => {
    await fetch(`/api/admin/charities/${charity.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_featured: !charity.is_featured }),
    });
    await refresh();
  };

  const handleDelete = async (charityId: string) => {
    await fetch(`/api/admin/charities/${charityId}`, { method: "DELETE" });
    await refresh();
  };

  return (
    <Card className="lg:col-span-2">
      <CardTitle>Charity management</CardTitle>
      <CardDescription className="mt-1">
        Add new partner organizations or update featured placement.
      </CardDescription>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
            Featured
          </label>
        </div>
        <div className="mt-3">
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description"
          />
        </div>
        <div className="mt-3">
          <Input
            value={image}
            onChange={(event) => setImage(event.target.value)}
            placeholder="Image URL (optional)"
          />
        </div>
        <Button className="mt-4" onClick={handleCreate} disabled={loading}>
          {loading ? "Saving" : "Add charity"}
        </Button>
        <div className="mt-6 space-y-3">
          {charities.map((charity) => (
            <div
              key={charity.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-[color:var(--color-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            >
              {editingId === charity.id ? (
                <div className="flex-1 space-y-2">
                  <Input value={editName} onChange={(event) => setEditName(event.target.value)} />
                  <Textarea
                    value={editDescription}
                    onChange={(event) => setEditDescription(event.target.value)}
                  />
                  <Input
                    value={editImage}
                    onChange={(event) => setEditImage(event.target.value)}
                    placeholder="Image URL"
                  />
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold">{charity.name}</p>
                  <p className="text-xs text-[color:var(--color-ink-muted)]">{charity.description}</p>
                </div>
              )}
              <div className="flex gap-2">
                {editingId === charity.id ? (
                  <>
                    <Button variant="secondary" size="sm" onClick={() => saveEdit(charity.id)}>
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" onClick={cancelEdit}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => toggleFeatured(charity)}>
                      {charity.is_featured ? "Unfeature" : "Feature"}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => startEdit(charity)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(charity.id)}>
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
