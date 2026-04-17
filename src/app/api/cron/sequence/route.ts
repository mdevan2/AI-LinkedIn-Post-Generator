import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { safeSend } from "@/lib/resend";
import { tipsEmail } from "@/lib/emails/tips";
import { upsellEmail } from "@/lib/emails/upsell";
import { storyEmail } from "@/lib/emails/story";
import { discountEmail } from "@/lib/emails/discount";

/**
 * Daily orchestrator for the welcome email sequence. One cron job, four stages:
 *
 *   Day 0  → welcome (sent on first dashboard visit, not here)
 *   Day 1  → tips (5 viral hooks)
 *   Day 3  → upsell to Pro (gated: must have generated 1+ post)
 *   Day 7  → founder story / case study
 *   Day 14 → 30% discount last-nudge
 *
 * Each stage is idempotent: we only send if the corresponding *_email_sent_at
 * column is null. Free-plan-only stages also check the plan column so paid
 * users don't get spammed.
 *
 * Triggered daily by Vercel Cron at 14:00 UTC. Protected by CRON_SECRET.
 */

type Stage = {
  name: string;
  daysSinceSignup: number;
  proGated: boolean; // only send to free users
  activationGated: boolean; // require >=1 post generated
  column:
    | "tips_email_sent_at"
    | "upsell_email_sent_at"
    | "story_email_sent_at"
    | "discount_email_sent_at";
  build: (
    name?: string | null,
    posts?: number
  ) => { subject: string; html: string };
};

const STAGES: Stage[] = [
  {
    name: "tips",
    daysSinceSignup: 1,
    proGated: false,
    activationGated: false,
    column: "tips_email_sent_at",
    build: (name) => tipsEmail(name),
  },
  {
    name: "upsell",
    daysSinceSignup: 3,
    proGated: true,
    activationGated: true,
    column: "upsell_email_sent_at",
    build: (name, posts) => upsellEmail(name, posts),
  },
  {
    name: "story",
    daysSinceSignup: 7,
    proGated: false,
    activationGated: false,
    column: "story_email_sent_at",
    build: (name) => storyEmail(name),
  },
  {
    name: "discount",
    daysSinceSignup: 14,
    proGated: true,
    activationGated: true,
    column: "discount_email_sent_at",
    build: (name) => discountEmail(name),
  },
];

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    auth !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const results: Record<string, { eligible: number; sent: number }> = {};

  for (const stage of STAGES) {
    const olderThan = new Date(
      Date.now() - (stage.daysSinceSignup + 1) * 86400_000
    ).toISOString();
    const newerThan = new Date(
      Date.now() - stage.daysSinceSignup * 86400_000
    ).toISOString();

    let q = admin
      .from("profiles")
      .select("id, email, full_name, plan")
      .is(stage.column, null)
      .not("email", "is", null)
      .gte("created_at", olderThan)
      .lte("created_at", newerThan)
      .limit(200);

    if (stage.proGated) q = q.eq("plan", "free");

    const { data, error } = await q;
    if (error) {
      console.error(`stage ${stage.name} query error:`, error);
      results[stage.name] = { eligible: 0, sent: 0 };
      continue;
    }

    let sent = 0;
    for (const profile of data ?? []) {
      let posts = 0;
      if (stage.activationGated) {
        const { count } = await admin
          .from("posts")
          .select("*", { count: "exact", head: true })
          .eq("user_id", profile.id);
        posts = count ?? 0;
        if (posts < 1) continue;
      }

      const { subject, html } = stage.build(profile.full_name, posts);
      const ok = await safeSend({ to: profile.email!, subject, html });
      if (ok) {
        await admin
          .from("profiles")
          .update({ [stage.column]: new Date().toISOString() })
          .eq("id", profile.id);
        sent++;
      }
    }

    results[stage.name] = { eligible: data?.length ?? 0, sent };
  }

  return NextResponse.json({ results });
}
