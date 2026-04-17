import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPolar } from "@/lib/polar";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const polar = getPolar();

  try {
    const session = await polar.customerSessions.create({
      externalCustomerId: user.id,
      returnUrl: `${appUrl}/dashboard`,
    });
    return NextResponse.json({ url: session.customerPortalUrl });
  } catch (e) {
    console.error("Polar createCustomerSession error:", e);
    const message = e instanceof Error ? e.message : "Could not open portal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
