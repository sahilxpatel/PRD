"use client";

import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

export function StatCard({ className, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(
        "rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_30px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl",
        className
      )}
      {...props}
    />
  );
}

export function StatLabel({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs uppercase tracking-[0.2em] text-white/50", className)} {...props} />;
}

export function StatValue({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("mt-2 font-display text-2xl font-semibold text-[color:var(--color-ink)]", className)} {...props} />
  );
}
