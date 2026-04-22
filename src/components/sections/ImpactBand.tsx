import { StatCard, StatLabel, StatValue } from "@/components/ui/stat";

export function ImpactBand() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-12">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard>
          <StatLabel>Score memory</StatLabel>
          <StatValue>5 latest rounds</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Monthly draw</StatLabel>
          <StatValue>1 jackpot + 2 tiers</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Charity pledge</StatLabel>
          <StatValue>10% minimum contribution</StatValue>
        </StatCard>
      </div>
    </section>
  );
}
