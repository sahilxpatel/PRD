export const PRIZE_SPLIT = {
  match5: 0.4,
  match4: 0.35,
  match3: 0.25,
} as const;

export function distributePrizePool(options: {
  totalPoolCents: number;
  winners: { match5: number; match4: number; match3: number };
  rolloverCents: number;
}) {
  const baseMatch5Pool = Math.floor(options.totalPoolCents * PRIZE_SPLIT.match5);
  const match5Pool = baseMatch5Pool + options.rolloverCents;
  const match4Pool = Math.floor(options.totalPoolCents * PRIZE_SPLIT.match4);
  const match3Pool = options.totalPoolCents - baseMatch5Pool - match4Pool;

  const payouts = {
    match5: options.winners.match5 > 0 ? Math.floor(match5Pool / options.winners.match5) : 0,
    match4: options.winners.match4 > 0 ? Math.floor(match4Pool / options.winners.match4) : 0,
    match3: options.winners.match3 > 0 ? Math.floor(match3Pool / options.winners.match3) : 0,
  };

  const rolloverCents = options.winners.match5 > 0 ? 0 : match5Pool;

  return { payouts, rolloverCents };
}
