import type { Subscription, SubscriptionPlan } from "@/types/database";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function mapSubscriptionError(error: unknown) {
  const message = (error as { message?: string } | null)?.message ?? "";
  if (
    message.includes("Could not find the table 'public.subscriptions' in the schema cache") ||
    message.includes("relation \"public.subscriptions\" does not exist")
  ) {
    return new Error(
      "Database setup incomplete: run the SQL in supabase/schema.sql in your Supabase SQL editor, then refresh."
    );
  }
  return error as Error;
}

export async function getSubscription() {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return null;
  }

  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw mapSubscriptionError(error);
  }

  return data as Subscription | null;
}

export async function startCheckout(planType: SubscriptionPlan) {
  const response = await fetch("/api/stripe/create-checkout-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ planType }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload?.error ?? "Unable to start checkout");
  }

  const payload = (await response.json()) as { url?: string };

  if (payload.url) {
    window.location.assign(payload.url);
  }
}

export async function openBillingPortal() {
  const response = await fetch("/api/stripe/portal", { method: "POST" });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload?.error ?? "Unable to open billing portal");
  }

  const payload = (await response.json()) as { url?: string };
  if (payload.url) {
    window.location.assign(payload.url);
  }
}
