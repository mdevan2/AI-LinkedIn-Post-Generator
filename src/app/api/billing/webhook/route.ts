import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getWebhookVerifier } from "@/lib/polar";
import { WebhookVerificationError } from "standardwebhooks";

// Polar event types we care about
type PolarEventType =
  | "subscription.created"
  | "subscription.updated"
  | "subscription.canceled"
  | "subscription.revoked"
  | "subscription.uncanceled"
  | "order.created"
  | "checkout.created"
  | "checkout.updated";

type PolarSubscription = {
  id: string;
  status: string; // active | canceled | past_due | unpaid | incomplete | trialing | paused
  customer_id: string;
  product_id: string;
  current_period_end: string | null;
  ends_at: string | null;
  cancel_at_period_end: boolean;
  customer?: {
    id: string;
    email: string;
    external_id: string | null;
  };
  metadata?: Record<string, string | number | boolean>;
};

type PolarWebhookEvent = {
  type: PolarEventType;
  data: PolarSubscription | Record<string, unknown>;
};

export async function POST(request: Request) {
  const raw = await request.text();

  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  let event: PolarWebhookEvent;
  try {
    const verifier = getWebhookVerifier();
    event = verifier.verify(raw, headers) as PolarWebhookEvent;
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      console.error("Polar webhook signature invalid:", err.message);
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
    console.error("Polar webhook config error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook config error" },
      { status: 500 }
    );
  }

  const eventType = event.type;
  const data = event.data as PolarSubscription;

  // Only process subscription lifecycle events
  if (!eventType.startsWith("subscription.")) {
    return NextResponse.json({ received: true, ignored: eventType });
  }

  // Match user via externalCustomerId (we set this in checkout)
  const userId =
    data.customer?.external_id ??
    (typeof data.metadata?.user_id === "string"
      ? (data.metadata.user_id as string)
      : null);

  if (!userId) {
    console.warn(
      `Polar webhook ${eventType} missing user id for subscription ${data.id}`
    );
    return NextResponse.json({ received: true, warning: "no user id" });
  }

  const admin = createAdminClient();

  // Determine plan based on status
  // - active / trialing / past_due → keep on pro
  // - canceled but not yet ended → still pro until ends_at
  // - revoked / paused / unpaid → downgrade
  const isPro =
    data.status === "active" ||
    data.status === "trialing" ||
    data.status === "past_due" ||
    (data.status === "canceled" && !!data.current_period_end);

  await admin
    .from("profiles")
    .update({
      plan: isPro ? "pro" : "free",
      polar_customer_id: data.customer_id ?? null,
      polar_subscription_id: data.id,
      polar_product_id: data.product_id ?? null,
      subscription_status: data.status ?? null,
      current_period_end: data.current_period_end ?? data.ends_at ?? null,
    })
    .eq("id", userId);

  return NextResponse.json({ received: true, processed: eventType });
}
