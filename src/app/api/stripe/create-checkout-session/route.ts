import { NextResponse } from "next/server";
import { z } from "zod";
import { appUrl } from "@/lib/env/public";
import { getServerEnv } from "@/lib/env/server";
import { stripe } from "@/lib/stripe";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  planType: z.enum(["monthly", "yearly"]),
});

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = schema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const serverEnv = getServerEnv();

  const priceId =
    body.data.planType === "monthly"
      ? serverEnv.STRIPE_PRICE_MONTHLY
      : serverEnv.STRIPE_PRICE_YEARLY;

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("users")
    .select("stripe_customer_id, email")
    .eq("id", data.user.id)
    .single();

  let customerId = profile?.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: data.user.email ?? profile?.email ?? undefined,
      metadata: { user_id: data.user.id },
    });
    customerId = customer.id;
    await admin.from("users").update({ stripe_customer_id: customerId }).eq("id", data.user.id);
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${appUrl}/dashboard?checkout=success`,
    cancel_url: `${appUrl}/dashboard?checkout=cancelled`,
    subscription_data: {
      metadata: { user_id: data.user.id, plan_type: body.data.planType },
    },
    metadata: { user_id: data.user.id, plan_type: body.data.planType },
  });

  return NextResponse.json({ url: session.url });
}
