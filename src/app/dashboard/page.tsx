import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import SignOutButton from "./SignOutButton";
import UpgradeButton from "./UpgradeButton";
import { safeSend } from "@/lib/resend";
import { welcomeEmail } from "@/lib/emails/welcome";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, full_name, email, welcome_email_sent_at")
    .eq("id", user.id)
    .single();

  // Fire welcome email exactly once, on first dashboard visit (the activation
  // moment). We don't await — render the dashboard immediately.
  if (profile && !profile.welcome_email_sent_at && profile.email) {
    void (async () => {
      const { subject, html } = welcomeEmail(profile.full_name);
      const sent = await safeSend({ to: profile.email!, subject, html });
      if (sent) {
        await supabase
          .from("profiles")
          .update({ welcome_email_sent_at: new Date().toISOString() })
          .eq("id", user.id);
      }
    })();
  }

  const { data: posts } = await supabase
    .from("posts")
    .select("id, topic, tone, length, content, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  const today = new Date().toISOString().slice(0, 10);
  const { data: usage } = await supabase
    .from("usage_daily")
    .select("count")
    .eq("user_id", user.id)
    .eq("day", today)
    .maybeSingle();

  const plan = profile?.plan ?? "free";
  const usedToday = usage?.count ?? 0;

  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
      <nav className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-[#0a66c2]" />
            PostPilot
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                plan === "pro"
                  ? "bg-[#0a66c2] text-white"
                  : "bg-zinc-100 text-zinc-700"
              }`}
            >
              {plan === "pro" ? "PRO" : "FREE"}
            </span>
            <UpgradeButton plan={plan as "free" | "pro"} />
            <span className="text-zinc-500">{profile?.email}</span>
            <SignOutButton />
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <DashboardClient
          initialPosts={posts ?? []}
          plan={plan}
          usedToday={usedToday}
        />
      </main>
    </div>
  );
}
