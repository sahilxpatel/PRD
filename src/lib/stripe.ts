import "server-only";
import Stripe from "stripe";
import { getServerEnv } from "@/lib/env/server";

const serverEnv = getServerEnv();

export const stripe = new Stripe(serverEnv.STRIPE_SECRET_KEY, {
  apiVersion: "2026-03-25.dahlia",
  typescript: true,
});
