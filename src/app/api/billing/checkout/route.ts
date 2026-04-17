import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPolar, POLAR_PRODUCT_ID_PRO } from "@/lib/polar";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (!POLAR_PRODUCT_ID_PRO) {
    return NextResponse.json(
      { error: "Billing not configured (POLAR_PRODUCT_ID_PRO)" },
      { status: 500 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const polar = getPolar();

  try {
    const checkout = await polar.checkouts.create({
      products: [POLAR_PRODUCT_ID_PRO],
      customerEmail: user.email ?? undefined,
      // External customer ID — Polar will reuse the same Polar customer record
      // across checkouts for this user, and webhooks include it.
      externalCustomerId: user.id,
      successUrl: `${appUrl}/dashboard?checkout=success&checkout_id={CHECKOUT_ID}`,
      // Mirror the Supabase user id into the subscription metadata so webhooks
      // can match even if externalCustomerId is missing.
      metadata: { user_id: user.id },
    });
    return NextResponse.json({ url: checkout.url });
  } catch (e) {
    console.error("Polar createCheckout error:", e);
    const message = e instanceof Error ? e.message : "Checkout creation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
