import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { Check, Sparkles, Zap, TrendingUp } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col bg-white text-zinc-900">
      {/* Nav */}
      <nav className="border-b border-zinc-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-[#0a66c2]" />
            PostPilot
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/pricing" className="text-zinc-600 hover:text-zinc-900">
              Pricing
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-[#0a66c2] px-4 py-2 font-medium text-white hover:bg-[#084d94]"
            >
              Start free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto w-full max-w-4xl px-6 py-24 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#0a66c2]">
          <Sparkles className="h-3 w-3" />
          Powered by Claude Sonnet 4.5
        </div>
        <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl">
          Write LinkedIn posts that{" "}
          <span className="text-[#0a66c2]">actually get seen</span>
        </h1>
        <p className="mx-auto mb-10 max-w-2xl text-xl text-zinc-600">
          Stop staring at a blank page. PostPilot generates scroll-stopping
          LinkedIn posts in your voice — backed by AI trained on what works in
          2026.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/login"
            className="rounded-lg bg-[#0a66c2] px-6 py-3 font-medium text-white hover:bg-[#084d94]"
          >
            Try free — no card required →
          </Link>
          <Link
            href="/pricing"
            className="rounded-lg border border-zinc-300 px-6 py-3 font-medium text-zinc-900 hover:bg-zinc-50"
          >
            See pricing
          </Link>
        </div>
        <p className="mt-4 text-sm text-zinc-500">
          No credit card required · 3 free posts per day forever
        </p>
      </section>

      {/* Features */}
      <section className="border-t border-zinc-200 bg-zinc-50 py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="mb-12 text-center text-3xl font-bold">
            Everything you need to ship great posts daily
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            <Feature
              icon={<Zap className="h-6 w-6" />}
              title="10-second drafts"
              body="Type your idea, pick a tone, get a polished post. No more 30-minute writing sessions."
            />
            <Feature
              icon={<TrendingUp className="h-6 w-6" />}
              title="Hooks that work"
              body="Every post opens with a scroll-stopping hook proven to drive engagement on LinkedIn."
            />
            <Feature
              icon={<Sparkles className="h-6 w-6" />}
              title="6 distinct tones"
              body="Professional, storytelling, contrarian, educational, inspirational, witty — match your voice."
            />
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="mb-12 text-center text-3xl font-bold">
            Simple pricing. Cancel anytime.
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <PriceCard
              name={PLANS.free.name}
              price={PLANS.free.price}
              features={[...PLANS.free.features]}
              cta="Start free"
              href="/login"
            />
            <PriceCard
              name={PLANS.pro.name}
              price={PLANS.pro.price}
              features={[...PLANS.pro.features]}
              cta="Get Pro"
              href="/login"
              highlight
            />
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-sm text-zinc-500 sm:flex-row">
          <div>© {new Date().getFullYear()} PostPilot · Built with Claude</div>
          <div className="flex gap-4">
            <Link href="/pricing" className="hover:text-zinc-900">
              Pricing
            </Link>
            <Link href="/privacy" className="hover:text-zinc-900">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-zinc-900">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
      <div className="mb-3 inline-flex rounded-lg bg-blue-50 p-2 text-[#0a66c2]">
        {icon}
      </div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-zinc-600">{body}</p>
    </div>
  );
}

function PriceCard({
  name,
  price,
  features,
  cta,
  href,
  highlight = false,
}: {
  name: string;
  price: number;
  features: string[];
  cta: string;
  href: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl p-8 ${
        highlight
          ? "bg-[#0a66c2] text-white ring-2 ring-[#0a66c2]"
          : "bg-white ring-1 ring-zinc-200"
      }`}
    >
      <h3 className="mb-1 text-xl font-semibold">{name}</h3>
      <div className="mb-2">
        <span className="text-4xl font-bold">${price}</span>
        <span className={highlight ? "text-blue-100" : "text-zinc-500"}>
          /mo
        </span>
      </div>
      {highlight && (
        <p className="mb-4 text-sm text-blue-100">7-day free trial</p>
      )}
      <ul className="mb-8 space-y-3 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 flex-shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      <Link
        href={href}
        className={`block rounded-lg px-4 py-3 text-center font-medium ${
          highlight
            ? "bg-white text-[#0a66c2] hover:bg-zinc-100"
            : "bg-zinc-900 text-white hover:bg-zinc-800"
        }`}
      >
        {cta}
      </Link>
    </div>
  );
}
