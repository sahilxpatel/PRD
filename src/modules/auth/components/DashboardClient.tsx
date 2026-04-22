"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CharityPanel } from "@/modules/charity/components/CharityPanel";
import { DrawPanel } from "@/modules/draw/components/DrawPanel";
import { WinningsPanel } from "@/modules/draw/components/WinningsPanel";
import { ScoresPanel } from "@/modules/scores/components/ScoresPanel";
import { SubscriptionPanel } from "@/modules/subscription/components/SubscriptionPanel";
import type { SubscriptionStatus } from "@/types/database";

export function DashboardClient({
  email,
  role,
}: {
  email: string;
  role: string;
}) {
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const isActive = status === "active";

  return (
    <DashboardShell
      title="Your dashboard"
      subtitle="Manage your scores, subscription, and monthly draw participation."
    >
      <Card>
        <CardTitle>Account</CardTitle>
        <CardDescription className="mt-1">Signed in as {email}</CardDescription>
        <CardContent>
          <p className="text-sm text-[color:var(--color-ink-muted)]">Role: {role}</p>
        </CardContent>
      </Card>
      <SubscriptionPanel onStatusChange={setStatus} />
      <ScoresPanel isActive={isActive} />
      <CharityPanel />
      <DrawPanel />
      <WinningsPanel />
    </DashboardShell>
  );
}
