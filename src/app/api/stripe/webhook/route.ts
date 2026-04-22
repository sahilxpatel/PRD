import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { getServerEnv } from "@/lib/env/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { sendEmail } from "@/services/email";
import type { SubscriptionPlan, SubscriptionStatus } from "@/types/database";

export const runtime = "nodejs";

const serverEnv = getServerEnv();

function mapStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  if (status === "active" || status === "trialing") {
    return "active";
  }
  if (status === "canceled") {
    return "cancelled";
  }
  return "inactive";
}

function planFromPriceId(priceId: string | null): SubscriptionPlan {
  if (priceId === serverEnv.STRIPE_PRICE_YEARLY) {
    return "yearly";
  }
  return "monthly";
}

async function resolveUserId(admin: ReturnType<typeof createSupabaseAdminClient>, customerId?: string | null, metadataId?: string | null) {
  if (metadataId) {
    return metadataId;
  }

  if (!customerId) {
    return null;
  }

  const { data } = await admin
    .from("users")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .single();

  return data?.id ?? null;
}

async function syncSubscription(subscription: Stripe.Subscription, metadataUserId?: string | null) {
  const admin = createSupabaseAdminClient();
  const customerId =
    typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const userId = await resolveUserId(admin, customerId, metadataUserId ?? subscription.metadata?.user_id ?? null);

  if (!userId) {
    return;
  }

  const item = subscription.items.data[0];
  const priceId = item?.price.id ?? null;
  const amountCents = item?.price.unit_amount ?? null;
  const currency = item?.price.currency ?? null;
  const renewalTimestamp =
    (subscription as Stripe.Subscription & { current_period_end?: number }).current_period_end ?? null;
  const renewalDate = renewalTimestamp ? new Date(renewalTimestamp * 1000).toISOString() : null;

  await admin.from("users").update({ stripe_customer_id: customerId }).eq("id", userId);

  await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      plan_type: planFromPriceId(priceId),
      status: mapStatus(subscription.status),
      renewal_date: renewalDate,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: customerId,
      amount_cents: amountCents,
      currency,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_subscription_id" }
  );

  const { data: profile } = await admin
    .from("users")
    .select("email")
    .eq("id", userId)
    .single();

  if (profile?.email) {
    await sendEmail({
      to: profile.email,
      subject: "Your membership status updated",
      html: `<p>Your membership is now <strong>${mapStatus(subscription.status)}</strong>.</p>`,
    });
  }
}

export async function POST(request: Request) {
  if (!serverEnv.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const body = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, serverEnv.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
        await syncSubscription(subscription, session.metadata?.user_id ?? null);
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await syncSubscription(subscription);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
