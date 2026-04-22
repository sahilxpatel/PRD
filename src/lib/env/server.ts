import "server-only";
import { z } from "zod";

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRICE_MONTHLY: z.string().min(1),
  STRIPE_PRICE_YEARLY: z.string().min(1),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
});

type ServerEnv = z.infer<typeof serverSchema>;

export function getServerEnv(): ServerEnv {
  const rawServerEnv = {
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
    STRIPE_PRICE_MONTHLY: process.env.STRIPE_PRICE_MONTHLY,
    STRIPE_PRICE_YEARLY: process.env.STRIPE_PRICE_YEARLY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
  };

  const parsed = serverSchema.safeParse(rawServerEnv);

  if (parsed.success) {
    return parsed.data;
  }

  if (process.env.NODE_ENV === "production") {
    console.error("Missing/invalid env:", parsed.error?.format());
    throw new Error("Missing required server environment variables.");
  }

  console.warn("Missing server env vars. Configure Stripe and Supabase keys.");
  console.warn("Validation Error:", parsed.error?.format());

  return {
    SUPABASE_SERVICE_ROLE_KEY: rawServerEnv.SUPABASE_SERVICE_ROLE_KEY ?? "",
    STRIPE_SECRET_KEY: rawServerEnv.STRIPE_SECRET_KEY ?? "",
    STRIPE_WEBHOOK_SECRET: rawServerEnv.STRIPE_WEBHOOK_SECRET,
    STRIPE_PRICE_MONTHLY: rawServerEnv.STRIPE_PRICE_MONTHLY ?? "",
    STRIPE_PRICE_YEARLY: rawServerEnv.STRIPE_PRICE_YEARLY ?? "",
    RESEND_API_KEY: rawServerEnv.RESEND_API_KEY,
    EMAIL_FROM: rawServerEnv.EMAIL_FROM,
  } as ServerEnv;
}
