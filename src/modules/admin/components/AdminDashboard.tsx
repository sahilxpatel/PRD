"use client";

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { StatCard, StatLabel, StatValue } from "@/components/ui/stat";
import { AdminCharityManager } from "@/modules/admin/components/AdminCharityManager";
import { AdminCharityEventsManager } from "@/modules/admin/components/AdminCharityEventsManager";
import { AdminDrawControl } from "@/modules/admin/components/AdminDrawControl";
import { AdminWinnerReview } from "@/modules/admin/components/AdminWinnerReview";
import { AdminScoreManager } from "@/modules/admin/components/AdminScoreManager";
import { AdminSubscriptionManager } from "@/modules/admin/components/AdminSubscriptionManager";
import { AdminUserManager } from "@/modules/admin/components/AdminUserManager";
import type { Charity } from "@/types/database";
import { formatCurrency } from "@/lib/utils";

export function AdminDashboard({
  stats,
  charities,
  charityImpact,
}: {
  stats: {
    totalUsers: number;
    activeSubscriptions: number;
    prizePoolCents: number;
    charitySelections: number;
    pendingWinners: number;
    totalImpactCents: number;
    totalPayoutsCents: number;
    publishedDraws: number;
    totalWinners: number;
  };
  charities: Charity[];
  charityImpact: { name: string; totalCents: number }[];
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="font-display text-3xl font-semibold text-[color:var(--color-ink)] sm:text-4xl">
        Admin control room
      </h1>
      <p className="mt-2 text-sm text-[color:var(--color-ink-muted)]">
        Run draws, verify winners, and track overall impact.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard>
          <StatLabel>Total users</StatLabel>
          <StatValue>{stats.totalUsers}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Active subscribers</StatLabel>
          <StatValue>{stats.activeSubscriptions}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Prize pool</StatLabel>
          <StatValue>{formatCurrency(stats.prizePoolCents)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Charity selections</StatLabel>
          <StatValue>{stats.charitySelections}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Pending winners</StatLabel>
          <StatValue>{stats.pendingWinners}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Impact total</StatLabel>
          <StatValue>{formatCurrency(stats.totalImpactCents)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Payouts issued</StatLabel>
          <StatValue>{formatCurrency(stats.totalPayoutsCents)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Published draws</StatLabel>
          <StatValue>{stats.publishedDraws}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Total winners</StatLabel>
          <StatValue>{stats.totalWinners}</StatValue>
        </StatCard>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <AdminDrawControl />
        <AdminWinnerReview />
        <AdminCharityManager initialCharities={charities} />
        <AdminCharityEventsManager charities={charities} />
      </div>
      <div className="mt-10">
        <Card>
          <CardTitle>Charity contribution totals</CardTitle>
          <CardDescription className="mt-1">
            Top charities based on active subscription contributions.
          </CardDescription>
          <CardContent>
            <div className="space-y-3">
              {charityImpact.length === 0 ? (
                <p className="text-sm text-[color:var(--color-ink-muted)]">
                  No contribution data yet.
                </p>
              ) : (
                charityImpact.map((row) => (
                  <div key={row.name} className="flex items-center justify-between text-sm">
                    <span>{row.name}</span>
                    <span className="font-semibold">{formatCurrency(row.totalCents)}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <AdminUserManager />
        <AdminSubscriptionManager />
        <AdminScoreManager />
      </div>
    </div>
  );
}
