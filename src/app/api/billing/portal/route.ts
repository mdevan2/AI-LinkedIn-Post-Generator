import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCustomer } from "@lemonsqueezy/lemonsqueezy.js";
import { initLemonSqueezy } from "@/lib/lemonsqueezy";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("ls_customer_id")
    .eq("id", user.id)
    .single();

  if (!profile?.ls_customer_id) {
    return NextResponse.json(
      { error: "No LemonSqueezy customer found. Subscribe first." },
      { status: 400 }
    );
  }

  initLemonSqueezy();

  const { data, error } = await getCustomer(profile.ls_customer_id);
  if (error || !data) {
    console.error("LS getCustomer error:", error);
    return NextResponse.json(
      { error: error?.message ?? "Could not fetch customer" },
      { status: 500 }
    );
  }

  const portalUrl = data.data.attributes.urls?.customer_portal;
  if (!portalUrl) {
    return NextResponse.json(
      {
        error:
          "No customer portal available. Customer may not have an active subscription.",
      },
      { status: 400 }
    );
  }

  return NextResponse.json({ url: portalUrl });
}
