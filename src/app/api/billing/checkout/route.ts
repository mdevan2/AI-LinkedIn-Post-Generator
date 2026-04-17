import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getPolar,
  POLAR_PRODUCT_ID_PRO_MONTHLY,
  POLAR_PRODUCT_ID_PRO_ANNUAL,
} from "@/lib/polar";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Optional ?period=annual; defaults to monthly
  const url = new URL(request.url);
  const period = url.searchParams.get("period") === "annual" ? "annual" : "monthly";
  const productId =
    period === "annual"
      ? POLAR_PRODUCT_ID_PRO_ANNUAL
      : POLAR_PRODUCT_ID_PRO_MONTHLY;

  if (!productId) {
    return NextResponse.json(
      { error: `Billing not configured (POLAR_PRODUCT_ID_PRO${period === "annual" ? "_ANNUAL" : ""})` },
      { status: 500 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const polar = getPolar();

  try {
    const checkout = await polar.checkouts.create({
      products: [productId],
      customerEmail: user.email ?? undefined,
      externalCustomerId: user.id,
      successUrl: `${appUrl}/dashboard?checkout=success&checkout_id={CHECKOUT_ID}`,
      metadata: { user_id: user.id, period },
    });
    return NextResponse.json({ url: checkout.url });
  } catch (e) {
    console.error("Polar createCheckout error:", e);
    const message = e instanceof Error ? e.message : "Checkout creation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
