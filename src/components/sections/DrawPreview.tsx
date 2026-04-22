import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";

const tiers = [
  { title: "Match 5", description: "40% of the monthly pool, plus any rollover." },
  { title: "Match 4", description: "35% of the pool split among four-match winners." },
  { title: "Match 3", description: "25% of the pool shared by three-match members." },
];

export function DrawPreview() {
  return (
    <Section className="mx-auto w-full max-w-6xl px-6">
      <SectionHeading
        title="Prize logic with clarity"
        description="Draws can be random or algorithmic based on community scoring patterns."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {tiers.map((tier) => (
          <Card key={tier.title}>
            <CardTitle>{tier.title}</CardTitle>
            <CardDescription className="mt-3">{tier.description}</CardDescription>
          </Card>
        ))}
      </div>
    </Section>
  );
}
