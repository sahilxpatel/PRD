"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { PLAN_DETAILS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { getSubscription, openBillingPortal, startCheckout } from "@/services/subscriptions";
import type { Subscription, SubscriptionStatus } from "@/types/database";

export function SubscriptionPanel({
  onStatusChange,
}: {
  onStatusChange?: (status: SubscriptionStatus | null) => void;
}) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getSubscription()
      .then((data) => {
        if (!active) {
          return;
        }
        setSubscription(data);
        onStatusChange?.(data?.status ?? null);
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
  }, [onStatusChange]);

  const handleCheckout = async (planType: "monthly" | "yearly") => {
    setError(null);
    try {
      await startCheckout(planType);
    } catch (checkoutError) {
      setError((checkoutError as Error).message);
    }
  };

  const handlePortal = async () => {
    setError(null);
    try {
      await openBillingPortal();
    } catch (portalError) {
      setError((portalError as Error).message);
    }
  };

  const isActive = subscription?.status === "active";

  return (
    <Card>
      <CardTitle>Membership</CardTitle>
      <CardDescription className="mt-1">
        Keep your subscription active to participate in monthly draws.
      </CardDescription>
      <CardContent>
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
        <div className="mt-3 rounded-2xl border border-white/20 bg-white/5 px-4 py-3 backdrop-blur-sm text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--color-ink-muted)]">
            Status
          </p>
          <p className="mt-2 text-sm font-semibold">
            {loading ? "Loading" : subscription?.status ?? "inactive"}
          </p>
          {subscription?.renewal_date ? (
            <p className="mt-1 text-xs text-[color:var(--color-ink-muted)]">
              Renews on {formatDate(subscription.renewal_date)}
            </p>
          ) : null}
        </div>
        {isActive ? (
          <div className="mt-4">
            <Button variant="secondary" onClick={handlePortal} disabled={loading}>
              Manage billing
            </Button>
          </div>
        ) : (
          <div className="mt-4 grid gap-3">
            <Button onClick={() => handleCheckout("monthly")} disabled={loading}>
              {PLAN_DETAILS.monthly.label} {PLAN_DETAILS.monthly.price}
            </Button>
            <Button variant="secondary" onClick={() => handleCheckout("yearly")} disabled={loading}>
              {PLAN_DETAILS.yearly.label} {PLAN_DETAILS.yearly.price}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
