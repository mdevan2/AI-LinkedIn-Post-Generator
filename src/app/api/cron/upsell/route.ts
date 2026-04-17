import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { safeSend } from "@/lib/resend";
import { upsellEmail } from "@/lib/emails/upsell";

/**
 * Daily cron — sends the upsell email to free-tier users 3 days after signup,
 * but only if they actually generated posts (so we don't spam dormant signups).
 *
 * Triggered by Vercel Cron (configured in vercel.json) once per day.
 * Protected by CRON_SECRET to prevent abuse.
 */
export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    auth !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  // Find candidates: free plan, signed up 3-4 days ago, no upsell email sent yet
  const fourDaysAgo = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString();
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();

  const { data: candidates, error } = await admin
    .from("profiles")
    .select("id, email, full_name")
    .eq("plan", "free")
    .is("upsell_email_sent_at", null)
    .gte("created_at", fourDaysAgo)
    .lte("created_at", threeDaysAgo)
    .not("email", "is", null)
    .limit(100);

  if (error) {
    console.error("upsell cron query error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let sent = 0;
  let skipped = 0;

  for (const profile of candidates ?? []) {
    // Only send to users who've actually generated at least 1 post (proves
    // intent, prevents spamming dormant accounts)
    const { count: postCount } = await admin
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", profile.id);

    if ((postCount ?? 0) < 1) {
      skipped++;
      continue;
    }

    const { subject, html } = upsellEmail(
      profile.full_name,
      postCount ?? undefined
    );
    const ok = await safeSend({
      to: profile.email!,
      subject,
      html,
    });

    if (ok) {
      await admin
        .from("profiles")
        .update({ upsell_email_sent_at: new Date().toISOString() })
        .eq("id", profile.id);
      sent++;
    }
  }

  return NextResponse.json({
    candidates: candidates?.length ?? 0,
    sent,
    skipped,
  });
}
