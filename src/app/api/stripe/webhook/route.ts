import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const sig = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) {
    return NextResponse.json(
      { error: "Missing signature or secret" },
      { status: 400 }
    );
  }

  const raw = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, secret);
  } catch (err) {
    console.error("Webhook signature failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const subId = session.subscription as string;
        if (subId) {
          const sub = await stripe.subscriptions.retrieve(subId);
          await syncSubscription(admin, sub);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await syncSubscription(admin, sub);
        break;
      }
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function syncSubscription(
  admin: ReturnType<typeof createAdminClient>,
  sub: Stripe.Subscription
) {
  const userId =
    (sub.metadata?.supabase_user_id as string | undefined) ?? null;

  // Fallback: look up via customer id
  let supabaseUserId = userId;
  if (!supabaseUserId) {
    const { data } = await admin
      .from("profiles")
      .select("id")
      .eq("stripe_customer_id", sub.customer as string)
      .maybeSingle();
    supabaseUserId = data?.id ?? null;
  }
  if (!supabaseUserId) {
    console.warn("No matching profile for subscription", sub.id);
    return;
  }

  const isActive =
    sub.status === "active" || sub.status === "trialing";
  const periodEndUnix = (sub as unknown as { current_period_end?: number })
    .current_period_end;

  await admin
    .from("profiles")
    .update({
      plan: isActive ? "pro" : "free",
      stripe_subscription_id: sub.id,
      subscription_status: sub.status,
      current_period_end: periodEndUnix
        ? new Date(periodEndUnix * 1000).toISOString()
        : null,
    })
    .eq("id", supabaseUserId);
}
