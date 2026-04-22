import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";

const steps = [
  {
    title: "Log five scores",
    description:
      "Add your latest rounds. The platform keeps only your most recent five, so your story stays fresh.",
  },
  {
    title: "Choose your charity",
    description:
      "Set a minimum 10% contribution and adjust it anytime to reflect what matters most this season.",
  },
  {
    title: "Enter the draw",
    description:
      "Each month we generate five numbers and compare them to your score history for shared prizes.",
  },
];

export function HowItWorks() {
  return (
    <Section className="mx-auto w-full max-w-6xl px-6">
      <SectionHeading
        title="A ritual that feels personal"
        description="The experience focuses on rhythm and reward instead of spreadsheets and scorecards."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <Card key={step.title}>
            <CardTitle>{step.title}</CardTitle>
            <CardDescription className="mt-3">{step.description}</CardDescription>
          </Card>
        ))}
      </div>
    </Section>
  );
}
