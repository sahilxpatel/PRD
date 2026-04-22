"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary:
    "bg-[color:var(--color-accent)] text-white shadow-[0_12px_30px_rgba(255,100,74,0.35)] hover:brightness-105",
  secondary:
    "bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur-md",
  ghost: "text-[color:var(--color-ink)] hover:bg-white/10",
} as const;

const sizes = {
  sm: "px-4 py-2",
  md: "px-5 py-2.5",
  lg: "px-6 py-3 text-base",
} as const;

type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}

const MotionLink = motion.create(Link);

type ButtonLinkProps = React.ComponentProps<typeof MotionLink> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function ButtonLink({
  href,
  children,
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonLinkProps) {
  return (
    <MotionLink
      href={href}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </MotionLink>
  );
}
