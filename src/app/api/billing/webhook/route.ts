import { NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { LS_WEBHOOK_SECRET } from "@/lib/lemonsqueezy";

// LemonSqueezy webhook events we care about
type LSEventName =
  | "subscription_created"
  | "subscription_updated"
  | "subscription_cancelled"
  | "subscription_resumed"
  | "subscription_expired"
  | "subscription_paused"
  | "subscription_unpaused"
  | "order_created";

type LSWebhookPayload = {
  meta: {
    event_name: LSEventName;
    custom_data?: { user_id?: string };
  };
  data: {
    id: string;
    type: string;
    attributes: {
      status?: string;
      customer_id?: number;
      variant_id?: number;
      renews_at?: string | null;
      ends_at?: string | null;
      [k: string]: unknown;
    };
  };
};

export async function POST(request: Request) {
  if (!LS_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "LS_WEBHOOK_SECRET not set" },
      { status: 500 }
    );
  }

  const raw = await request.text();
  const signature = request.headers.get("x-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing x-signature header" },
      { status: 400 }
    );
  }

  // Verify HMAC SHA256 signature
  const hmac = crypto.createHmac("sha256", LS_WEBHOOK_SECRET);
  const digest = hmac.update(raw).digest("hex");
  if (
    !crypto.timingSafeEqual(
      Buffer.from(digest, "hex"),
      Buffer.from(signature, "hex")
    )
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: LSWebhookPayload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventName = payload.meta.event_name;
  const userId = payload.meta.custom_data?.user_id;
  const attrs = payload.data.attributes;
  const subscriptionId = payload.data.id;

  if (!userId) {
    console.warn(
      `LS webhook ${eventName} for ${payload.data.type} ${subscriptionId} missing user_id`
    );
    return NextResponse.json({ received: true, warning: "no user_id" });
  }

  const admin = createAdminClient();

  // We only care about subscription lifecycle events. Order events can be ignored
  // for now since we use subscription_created as the upgrade signal.
  if (
    eventName === "subscription_created" ||
    eventName === "subscription_updated" ||
    eventName === "subscription_resumed" ||
    eventName === "subscription_unpaused"
  ) {
    const isActive =
      attrs.status === "active" ||
      attrs.status === "on_trial" ||
      attrs.status === "past_due"; // grace period — keep them on Pro

    await admin
      .from("profiles")
      .update({
        plan: isActive ? "pro" : "free",
        ls_customer_id: attrs.customer_id ? String(attrs.customer_id) : null,
        ls_subscription_id: subscriptionId,
        ls_variant_id: attrs.variant_id ? String(attrs.variant_id) : null,
        subscription_status: attrs.status ?? null,
        current_period_end: attrs.renews_at ?? attrs.ends_at ?? null,
      })
      .eq("id", userId);
  } else if (
    eventName === "subscription_cancelled" ||
    eventName === "subscription_expired" ||
    eventName === "subscription_paused"
  ) {
    // For "cancelled" the user keeps Pro until ends_at; downgrade only on "expired"
    const downgrade =
      eventName === "subscription_expired" ||
      eventName === "subscription_paused";

    await admin
      .from("profiles")
      .update({
        plan: downgrade ? "free" : "pro",
        subscription_status: attrs.status ?? null,
        current_period_end: attrs.ends_at ?? attrs.renews_at ?? null,
      })
      .eq("id", userId);
  }

  return NextResponse.json({ received: true });
}
