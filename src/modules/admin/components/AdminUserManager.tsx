"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

type UserRow = {
  id: string;
  email: string;
  role: "user" | "admin";
  created_at: string;
  subscriptions?: { status: string; plan_type: string; renewal_date: string | null }[] | null;
};

export function AdminUserManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async (search?: string) => {
    setLoading(true);
    const url = search ? `/api/admin/users?q=${encodeURIComponent(search)}` : "/api/admin/users";
    const response = await fetch(url);
    const payload = (await response.json()) as UserRow[];
    setUsers(payload);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const updateRole = async (id: string, role: "user" | "admin") => {
    setUpdatingId(id);
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role }),
    });
    await load(query);
    setUpdatingId(null);
  };

  return (
    <Card className="lg:col-span-2">
      <CardTitle>User management</CardTitle>
      <CardDescription className="mt-1">Review accounts and adjust roles.</CardDescription>
      <CardContent>
        <div className="flex flex-wrap gap-3">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by email"
          />
          <Button variant="secondary" onClick={() => load(query)} disabled={loading}>
            Search
          </Button>
        </div>
        <div className="mt-4 space-y-3">
          {loading ? <p className="text-sm text-[color:var(--color-ink-muted)]">Loading users.</p> : null}
          {users.map((user) => {
            const subscription = user.subscriptions?.[0];
            return (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold">{user.email}</p>
                  <p className="text-xs text-[color:var(--color-ink-muted)]">
                    Joined {formatDate(user.created_at)}
                    {subscription ? ` · ${subscription.status} ${subscription.plan_type}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className="h-9 rounded-full border border-white/20 bg-white/10 px-3 text-xs text-white"
                    value={user.role}
                    onChange={(event) => updateRole(user.id, event.target.value as "user" | "admin")}
                    disabled={updatingId === user.id}
                  >
                    <option value="user" className="bg-[#0a0a0a]">User</option>
                    <option value="admin" className="bg-[#0a0a0a]">Admin</option>
                  </select>
                  {updatingId === user.id ? (
                    <span className="text-xs text-[color:var(--color-ink-muted)]">Saving</span>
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
