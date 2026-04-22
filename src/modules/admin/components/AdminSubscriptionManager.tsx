"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

type SubscriptionRow = {
  id: string;
  user_id: string;
  status: "active" | "inactive" | "cancelled";
  plan_type: "monthly" | "yearly";
  renewal_date: string | null;
  amount_cents: number | null;
  users?: { email: string } | null;
};

export function AdminSubscriptionManager() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const response = await fetch("/api/admin/subscriptions");
    const payload = (await response.json()) as SubscriptionRow[];
    setSubscriptions(payload);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const updateSubscription = async (id: string, updates: Partial<SubscriptionRow>) => {
    setUpdatingId(id);
    await fetch("/api/admin/subscriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    await load();
    setUpdatingId(null);
  };

  return (
    <Card>
      <CardTitle>Subscription management</CardTitle>
      <CardDescription className="mt-1">Review and adjust member subscriptions.</CardDescription>
      <CardContent>
        {loading ? <p className="text-sm text-[color:var(--color-ink-muted)]">Loading subscriptions.</p> : null}
        <div className="mt-3 space-y-3">
          {subscriptions.map((subscription) => (
            <div
              key={subscription.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold">{subscription.users?.email ?? subscription.user_id}</p>
                <p className="text-xs text-[color:var(--color-ink-muted)]">
                  {subscription.plan_type} · {subscription.status}
                  {subscription.renewal_date ? ` · Renews ${formatDate(subscription.renewal_date)}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="h-9 rounded-full border border-white/20 bg-white/10 px-3 text-xs text-white"
                  value={subscription.status}
                  onChange={(event) =>
                    updateSubscription(subscription.id, { status: event.target.value as SubscriptionRow["status"] })
                  }
                  disabled={updatingId === subscription.id}
                >
                  <option value="active" className="bg-[#0a0a0a]">Active</option>
                  <option value="inactive" className="bg-[#0a0a0a]">Inactive</option>
                  <option value="cancelled" className="bg-[#0a0a0a]">Cancelled</option>
                </select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateSubscription(subscription.id, { status: "active" })}
                  disabled={updatingId === subscription.id}
                >
                  Mark active
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
