import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { calculateMatchCount, generateAlgorithmicDraw, generateRandomDraw } from "@/modules/draw/drawEngine";
import { distributePrizePool } from "@/modules/draw/prizePool";
import { sendEmail } from "@/services/email";

const schema = z.object({
  mode: z.enum(["random", "algorithmic"]),
  algorithm: z.enum(["most", "least"]).optional(),
  publish: z.boolean().optional(),
});

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = schema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const scoresResponse = await auth.admin.from("scores").select("user_id, score");
  const scores = scoresResponse.data ?? [];

  const allScores = scores.map((row) => row.score);
  const numbers =
    body.data.mode === "random"
      ? generateRandomDraw()
      : generateAlgorithmicDraw(allScores, body.data.algorithm ?? "most");

  const monthDate = new Date();
  monthDate.setDate(1);
  const month = monthDate.toISOString().slice(0, 10);

  const publish = body.data.publish ?? false;

  const existingPublished = await auth.admin
    .from("draws")
    .select("id")
    .eq("month", month)
    .eq("status", "published")
    .maybeSingle();

  const existingDraft = await auth.admin
    .from("draws")
    .select("id, status")
    .eq("month", month)
    .eq("status", "draft")
    .maybeSingle();

  const isDryRun = Boolean(existingPublished.data) && !publish;

  let drawRecord = existingDraft.data ?? null;

  if (!isDryRun) {
    if (drawRecord) {
      await auth.admin.from("draw_results").delete().eq("draw_id", drawRecord.id);
      await auth.admin.from("winners").delete().eq("draw_id", drawRecord.id);

      const updated = await auth.admin
        .from("draws")
        .update({
          numbers,
          type: body.data.mode,
          status: publish ? "published" : "draft",
          jackpot_rollover_cents: 0,
        })
        .eq("id", drawRecord.id)
        .select("*")
        .single();

      if (updated.data) {
        drawRecord = updated.data;
      }
    } else if (publish && existingPublished.data) {
      await auth.admin.from("draw_results").delete().eq("draw_id", existingPublished.data.id);
      await auth.admin.from("winners").delete().eq("draw_id", existingPublished.data.id);

      const updated = await auth.admin
        .from("draws")
        .update({
          numbers,
          type: body.data.mode,
          status: "published",
          jackpot_rollover_cents: 0,
        })
        .eq("id", existingPublished.data.id)
        .select("*")
        .single();

      if (updated.data) {
        drawRecord = updated.data;
      }
    } else {
      const inserted = await auth.admin
        .from("draws")
        .insert({
          month,
          numbers,
          type: body.data.mode,
          status: publish ? "published" : "draft",
        })
        .select("*")
        .single();

      if (inserted.data) {
        drawRecord = inserted.data;
      }
    }

    if (!drawRecord) {
      return NextResponse.json({ error: "Draw upsert failed" }, { status: 500 });
    }
  }

  const groupedScores = new Map<string, number[]>();
  scores.forEach((row) => {
    const current = groupedScores.get(row.user_id) ?? [];
    current.push(row.score);
    groupedScores.set(row.user_id, current);
  });

  const results: { user_id: string; match_count: 3 | 4 | 5 }[] = [];
  groupedScores.forEach((userScores, userId) => {
    const matchCount = calculateMatchCount(numbers, userScores);
    if (matchCount >= 3) {
      results.push({ user_id: userId, match_count: matchCount as 3 | 4 | 5 });
    }
  });

  const winnersCount = results.reduce(
    (acc, result) => {
      if (result.match_count === 5) acc.match5 += 1;
      if (result.match_count === 4) acc.match4 += 1;
      if (result.match_count === 3) acc.match3 += 1;
      return acc;
    },
    { match5: 0, match4: 0, match3: 0 }
  );

  const lastDrawQuery = auth.admin
    .from("draws")
    .select("jackpot_rollover_cents")
    .eq("status", "published")
    .order("month", { ascending: false })
    .limit(1);

  if (existingPublished.data) {
    lastDrawQuery.neq("month", month);
  }

  const lastDraw = await lastDrawQuery.maybeSingle();

  const rolloverCents = lastDraw.data?.jackpot_rollover_cents ?? 0;

  const subscriptions = await auth.admin
    .from("subscriptions")
    .select("amount_cents")
    .eq("status", "active");

  const totalPoolCents = (subscriptions.data ?? []).reduce((sum, row) => sum + (row.amount_cents ?? 0), 0);

  const { payouts, rolloverCents: nextRollover } = distributePrizePool({
    totalPoolCents,
    winners: winnersCount,
    rolloverCents,
  });

  let drawId: string | null = null;
  let drawStatus: "draft" | "published" | null = null;
  if (!isDryRun) {
    if (!drawRecord) {
      return NextResponse.json({ error: "Draw upsert failed" }, { status: 500 });
    }
    drawId = drawRecord.id;
    drawStatus = drawRecord.status;
  }

  if (!isDryRun && results.length > 0) {
    const drawResultsRows = results.map((result) => {
      const winningsCents =
        result.match_count === 5
          ? payouts.match5
          : result.match_count === 4
          ? payouts.match4
          : payouts.match3;

      return {
        draw_id: drawId as string,
        user_id: result.user_id,
        match_count: result.match_count,
        winnings_cents: winningsCents,
      };
    });

    await auth.admin.from("draw_results").insert(drawResultsRows);

    const winnersRows = results.map((result) => ({
      draw_id: drawId as string,
      user_id: result.user_id,
      status: "pending",
      payout_status: "pending",
    }));

    await auth.admin.from("winners").insert(winnersRows);

    if (publish) {
      const userIds = results.map((result) => result.user_id);
      const { data: profiles } = await auth.admin
        .from("users")
        .select("id, email")
        .in("id", userIds);

      if (profiles && profiles.length > 0) {
        await Promise.all(
          profiles
            .filter((profile) => Boolean(profile.email))
            .map((profile) =>
              sendEmail({
                to: profile.email as string,
                subject: "You have a winning draw result",
                html: `<p>Your numbers matched this month's draw. Visit your dashboard to upload proof and track payout status.</p>`,
              })
            )
        );
      }
    }
  }

  if (isDryRun) {
    return NextResponse.json({
      draw_id: existingPublished.data?.id ?? "preview",
      month,
      numbers,
      status: "draft",
      rollover_cents: nextRollover,
      mode: body.data.mode,
      algorithm: body.data.algorithm,
      is_simulation: true,
      total_pool_cents: totalPoolCents,
      winners: winnersCount,
      payouts,
    });
  }

  await auth.admin
    .from("draws")
    .update({ jackpot_rollover_cents: nextRollover })
    .eq("id", drawId as string);

  return NextResponse.json({
    draw_id: drawId as string,
    month,
    numbers,
    status: drawStatus as "draft" | "published",
    rollover_cents: nextRollover,
    mode: body.data.mode,
    algorithm: body.data.algorithm,
    is_simulation: !publish,
    total_pool_cents: totalPoolCents,
    winners: winnersCount,
    payouts,
  });
}
