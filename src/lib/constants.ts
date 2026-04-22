import type { SubscriptionPlan } from "@/types/database";

export const BRAND_NAME = "Horizon 45";
export const TAGLINE = "Every round becomes a chance to give back.";

export const PLAN_DETAILS: Record<SubscriptionPlan, { label: string; price: string; detail: string }> = {
  monthly: {
    label: "Monthly",
    price: "$12",
    detail: "Cancel anytime. Draw access included.",
  },
  yearly: {
    label: "Yearly",
    price: "$120",
    detail: "Best value. Includes bonus entries.",
  },
};

export const SCORE_LIMIT = 5;
export const DRAW_NUMBER_COUNT = 5;
export const DRAW_NUMBER_RANGE = 45;
