"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { MotionReveal } from "@/components/sections/MotionReveal";
import { BRAND_NAME, TAGLINE } from "@/lib/constants";
import { motion } from "framer-motion";
import { listScores } from "@/services/scores";
import { getLatestDraw } from "@/services/draws";
import { formatCurrency } from "@/lib/utils";

export function Hero() {
  const [recentScores, setRecentScores] = useState<number[]>([]);
  const [drawNumbers, setDrawNumbers] = useState<number[] | null>(null);
  const [impactCents, setImpactCents] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    
    Promise.all([
      listScores().catch(() => []),
      getLatestDraw().catch(() => null),
      fetch("/api/impact").then(r => r.json()).catch(() => ({ totalImpactCents: 0 }))
    ]).then(([scores, draw, impactData]) => {
      if (!active) return;
      if (scores.length > 0) {
        setRecentScores(scores.slice(0, 5).map((s) => s.score));
      }
      if (draw && draw.numbers) {
        setDrawNumbers(draw.numbers);
      }
      setImpactCents(impactData.totalImpactCents || 0);
      setLoading(false);
    });

    return () => { active = false; };
  }, []);

  const currentDollars = impactCents / 100;
  const milestone = Math.max(Math.ceil(currentDollars / 10000) * 10000, 10000);
  const impactPercentage = Math.min(Math.round((currentDollars / milestone) * 100), 100) || 0;
  const strokeDashoffset = 251.2 * (1 - impactPercentage / 100);
  return (
    <section className="relative overflow-hidden pb-16 pt-20 sm:pb-24 sm:pt-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-12 px-6 lg:flex-row lg:items-center">
        <MotionReveal className="flex-1">
          <Badge>Subscription + Impact</Badge>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-[color:var(--color-ink)] sm:text-5xl">
            {BRAND_NAME} turns every score into a shared win.
          </h1>
          <p className="mt-4 max-w-xl text-base text-[color:var(--color-ink-muted)] sm:text-lg">
            {TAGLINE} Track your last five rounds, join monthly draws, and direct a
            meaningful share of every subscription to charity.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/signup" size="lg">
              Start membership
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="secondary" size="lg">
              See your dashboard
            </ButtonLink>
          </div>
        </MotionReveal>
        <MotionReveal delay={0.1} className="flex-1">
          <div className="relative rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_30px_60px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
            <div className="grid gap-4">
              <div className="rounded-3xl bg-white/5 p-4 border border-white/10">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                  Upcoming draw
                </p>
                <div className="mt-3 flex items-center gap-2">
                  {loading ? (
                    <span className="text-sm text-white/50">Loading...</span>
                  ) : drawNumbers ? (
                    drawNumbers.map((num, i) => (
                      <motion.div
                        key={i}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 + i * 0.1, type: "spring", stiffness: 300, damping: 20 }}
                        className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-[color:var(--color-accent)] font-display text-lg sm:text-xl font-semibold text-white shadow-[0_0_15px_rgba(255,74,74,0.4)]"
                      >
                        {num.toString().padStart(2, "0")}
                      </motion.div>
                    ))
                  ) : (
                    <span className="text-sm text-white/50">No draw published yet.</span>
                  )}
                </div>
              </div>
              <div className="rounded-3xl bg-white/5 p-4 border border-white/10">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                  Your latest scores
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
                  {loading ? (
                    <span className="text-sm text-white/50 font-normal">Loading...</span>
                  ) : recentScores.length > 0 ? (
                    recentScores.map((value, i) => (
                      <span
                        key={`${value}-${i}`}
                        className="rounded-full bg-white/10 px-3 py-1 text-white border border-white/20"
                      >
                        {value}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-white/50 font-normal">No scores yet.</span>
                  )}
                </div>
              </div>
              <div className="rounded-3xl bg-black/40 px-4 py-5 border border-white/10">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                  Community impact
                </p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="relative h-16 w-16">
                    <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" className="fill-none stroke-white/10 stroke-[8]" />
                      <motion.circle
                        cx="50" cy="50" r="40"
                        className="fill-none stroke-[color:var(--color-accent)] stroke-[8]"
                        strokeDasharray="251.2"
                        initial={{ strokeDashoffset: 251.2 }}
                        animate={{ strokeDashoffset: strokeDashoffset }}
                        transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center font-display text-lg font-semibold text-white">
                      {loading ? "..." : `${impactPercentage}%`}
                    </div>
                  </div>
                  <div>
                    <p className="text-xl font-semibold text-white">
                      {loading ? "..." : formatCurrency(impactCents)}
                    </p>
                    <p className="text-sm text-white/50">donated this year</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
