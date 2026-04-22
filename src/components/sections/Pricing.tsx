import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";
import { PLAN_DETAILS } from "@/lib/constants";

export function Pricing() {
  return (
    <Section className="mx-auto w-full max-w-6xl px-6">
      <SectionHeading
        title="Memberships that fuel the draw"
        description="Pick a cadence and unlock monthly draws, score tracking, and personalized impact."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {Object.entries(PLAN_DETAILS).map(([key, plan]) => (
          <Card key={key} className={key === "yearly" ? "bg-[color:var(--color-accent)]/10" : undefined}>
            <CardTitle>{plan.label}</CardTitle>
            <p className="mt-3 font-display text-3xl font-semibold">{plan.price}</p>
            <CardDescription className="mt-2">{plan.detail}</CardDescription>
          </Card>
        ))}
      </div>
    </Section>
  );
}
