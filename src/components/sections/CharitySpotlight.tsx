"use client";

import { useEffect, useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";
import { motion, type Variants } from "framer-motion";
import { listCharities } from "@/services/charities";
import type { Charity } from "@/types/database";

const fallbackFeatures = [
  {
    title: "Clean water networks",
    description: "Accelerate access to safe drinking water for rural communities.",
  },
  {
    title: "Youth sports access",
    description: "Fund equipment and coaching for under-resourced schools.",
  },
  {
    title: "Mental wellness labs",
    description: "Support local clinics expanding trauma-informed care.",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export function CharitySpotlight() {
  const [featured, setFeatured] = useState<Charity[]>([]);

  useEffect(() => {
    listCharities()
      .then((items) => {
        const selected = items.filter((item) => item.is_featured).slice(0, 3);
        setFeatured(selected);
      })
      .catch(() => null);
  }, []);

  const features = featured.length
    ? featured.map((item) => ({
        title: item.name,
        description: item.description,
      }))
    : fallbackFeatures;

  return (
    <Section className="mx-auto w-full max-w-6xl px-6">
      <SectionHeading
        title="Impact you can point to"
        description="Every subscription has a visible destination, and you decide the focus."
      />
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="mt-10 grid gap-4 md:grid-cols-3"
      >
        {features.map((feature) => (
          <motion.div 
            key={feature.title} 
            variants={itemVariants} 
            whileHover={{ y: -8, scale: 1.02 }} 
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <Card className="h-full border-t border-t-[color:var(--color-accent)]/50 bg-gradient-to-b from-white/10 to-white/5">
              <CardTitle>{feature.title}</CardTitle>
              <CardDescription className="mt-3 text-white/50">{feature.description}</CardDescription>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
}
