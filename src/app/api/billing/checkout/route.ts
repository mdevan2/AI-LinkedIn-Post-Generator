import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCheckout } from "@lemonsqueezy/lemonsqueezy.js";
import {
  initLemonSqueezy,
  LS_STORE_ID,
  LS_VARIANT_ID_PRO,
} from "@/lib/lemonsqueezy";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (!LS_STORE_ID || !LS_VARIANT_ID_PRO) {
    return NextResponse.json(
      { error: "Billing not configured (LS_STORE_ID/LS_VARIANT_ID_PRO)" },
      { status: 500 }
    );
  }

  initLemonSqueezy();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const { data, error } = await createCheckout(LS_STORE_ID, LS_VARIANT_ID_PRO, {
    checkoutData: {
      email: user.email ?? undefined,
      // Pass the Supabase user id through so the webhook can match it back
      custom: { user_id: user.id },
    },
    productOptions: {
      redirectUrl: `${appUrl}/dashboard?checkout=success`,
      receiptButtonText: "Back to PostPilot",
      receiptLinkUrl: `${appUrl}/dashboard`,
      receiptThankYouNote: "Thanks for upgrading to PostPilot Pro!",
    },
    checkoutOptions: {
      embed: false,
    },
    testMode: process.env.NODE_ENV !== "production",
  });

  if (error || !data) {
    console.error("LS createCheckout error:", error);
    return NextResponse.json(
      { error: error?.message ?? "Checkout creation failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: data.data.attributes.url });
}
