import { createClient, createAdminClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { isAdmin, PLANS } from "@/lib/plans";
import Link from "next/link";
import { Sparkles, TrendingUp, Users, DollarSign, Zap } from "lucide-react";

export const metadata = { title: "Admin — PostPilot" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (!isAdmin(user.email)) redirect("/dashboard");

  const admin = createAdminClient();

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86400_000).toISOString();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400_000).toISOString();

  // ===== Headline metrics (in parallel) =====
  const [
    totalSignups,
    signupsToday,
    signupsThisWeek,
    proUsers,
    activeProUsers,
    canceledLast30,
    totalPostsGenerated,
    postsLast24h,
    activatedUsers,
    recentSignups,
    topGenerators,
  ] = await Promise.all([
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .gte("created_at", today),
    admin
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .gte("created_at", sevenDaysAgo),
    admin
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("plan", "pro"),
    admin
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("plan", "pro")
      .in("subscription_status", ["active", "trialing"]),
    admin
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("subscription_status", "canceled")
      .gte("current_period_end", thirtyDaysAgo),
    admin.from("posts").select("*", { count: "exact", head: true }),
    admin
      .from("posts")
      .select("*", { count: "exact", head: true })
      .gte("created_at", new Date(now.getTime() - 86400_000).toISOString()),
    admin.rpc("count_activated_users"),
    admin
      .from("profiles")
      .select("email, plan, created_at, subscription_status")
      .order("created_at", { ascending: false })
      .limit(15),
    admin
      .from("posts")
      .select("user_id, profiles!inner(email)")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const totalCount = totalSignups.count ?? 0;
  const proCount = activeProUsers.count ?? 0;
  const allProCount = proUsers.count ?? 0;
  const mrr = proCount * PLANS.pro.price;
  const conversion =
    totalCount > 0 ? ((allProCount / totalCount) * 100).toFixed(1) : "0.0";
  const activatedCount =
    typeof activatedUsers.data === "number" ? activatedUsers.data : 0;
  const activationRate =
    totalCount > 0
      ? ((activatedCount / totalCount) * 100).toFixed(1)
      : "0.0";

  // Aggregate top generators (in JS — small dataset)
  type GenRow = { user_id: string; profiles?: { email?: string } | null };
  const counts = new Map<string, { email: string; count: number }>();
  for (const r of (topGenerators.data as GenRow[] | null) ?? []) {
    const email = r.profiles?.email ?? r.user_id;
    const cur = counts.get(r.user_id);
    if (cur) cur.count++;
    else counts.set(r.user_id, { email, count: 1 });
  }
  const topByGen = [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
      <nav className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-[#0a66c2]" />
            PostPilot Admin
          </Link>
          <Link
            href="/dashboard"
            className="text-sm text-zinc-600 hover:text-zinc-900"
          >
            Back to dashboard →
          </Link>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        {/* Hero metrics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card
            icon={<DollarSign className="h-5 w-5" />}
            label="MRR"
            value={`$${mrr}`}
            sub={`${proCount} active Pro · ${allProCount} total`}
            highlight
          />
          <Card
            icon={<Users className="h-5 w-5" />}
            label="Total signups"
            value={String(totalCount)}
            sub={`+${signupsThisWeek.count ?? 0} last 7d · +${signupsToday.count ?? 0} today`}
          />
          <Card
            icon={<TrendingUp className="h-5 w-5" />}
            label="Conversion"
            value={`${conversion}%`}
            sub={`${allProCount} / ${totalCount} signups → Pro`}
          />
          <Card
            icon={<Zap className="h-5 w-5" />}
            label="Activation"
            value={`${activationRate}%`}
            sub={`${activatedCount} users generated 1+ post`}
          />
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card
            label="Posts generated (all time)"
            value={String(totalPostsGenerated.count ?? 0)}
          />
          <Card
            label="Posts last 24h"
            value={String(postsLast24h.count ?? 0)}
          />
          <Card
            label="Canceled last 30d"
            value={String(canceledLast30.count ?? 0)}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent signups */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <h3 className="mb-4 font-semibold">Recent signups</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-zinc-500">
                  <th className="pb-2 text-left font-medium">Email</th>
                  <th className="pb-2 text-left font-medium">Plan</th>
                  <th className="pb-2 text-right font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {(recentSignups.data ?? []).map((p, i) => (
                  <tr key={i} className="border-t border-zinc-100">
                    <td className="py-2 truncate max-w-[180px]">{p.email}</td>
                    <td className="py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          p.plan === "pro"
                            ? "bg-[#0a66c2] text-white"
                            : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {p.plan?.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2 text-right text-xs text-zinc-500">
                      {timeAgo(p.created_at)}
                    </td>
                  </tr>
                ))}
                {(recentSignups.data ?? []).length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-zinc-400">
                      No signups yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Top generators (last 200 posts) */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <h3 className="mb-1 font-semibold">Top generators</h3>
            <p className="mb-4 text-xs text-zinc-500">
              Among the last 200 generated posts
            </p>
            <table className="w-full text-sm">
              <tbody>
                {topByGen.map((u) => (
                  <tr
                    key={u.email}
                    className="border-t border-zinc-100"
                  >
                    <td className="py-2 truncate max-w-[200px]">{u.email}</td>
                    <td className="py-2 text-right font-medium">
                      {u.count} posts
                    </td>
                  </tr>
                ))}
                {topByGen.length === 0 && (
                  <tr>
                    <td className="py-8 text-center text-zinc-400">
                      No generations yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function Card({
  icon,
  label,
  value,
  sub,
  highlight = false,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl p-5 shadow-sm ring-1 ${
        highlight
          ? "bg-gradient-to-br from-[#0a66c2] to-[#084d94] text-white ring-[#0a66c2]"
          : "bg-white text-zinc-900 ring-zinc-200"
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        {icon && (
          <div className={highlight ? "text-blue-100" : "text-[#0a66c2]"}>
            {icon}
          </div>
        )}
        <div
          className={`text-xs font-medium uppercase tracking-wide ${
            highlight ? "text-blue-100" : "text-zinc-500"
          }`}
        >
          {label}
        </div>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && (
        <div
          className={`mt-1 text-xs ${
            highlight ? "text-blue-100" : "text-zinc-500"
          }`}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
