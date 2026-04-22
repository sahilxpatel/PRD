import { CtaBanner } from "@/components/sections/CtaBanner";
import { CharitySpotlight } from "@/components/sections/CharitySpotlight";
import { DrawPreview } from "@/components/sections/DrawPreview";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { ImpactBand } from "@/components/sections/ImpactBand";
import { Pricing } from "@/components/sections/Pricing";

export default function Home() {
  return (
    <main>
      <Hero />
      <ImpactBand />
      <HowItWorks />
      <DrawPreview />
      <CharitySpotlight />
      <Pricing />
      <CtaBanner />
    </main>
  );
}
