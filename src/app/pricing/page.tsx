import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { Check, Sparkles } from "lucide-react";

export default function PricingPage() {
  return (
    <div className="flex flex-1 flex-col bg-white text-zinc-900">
      <nav className="border-b border-zinc-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-[#0a66c2]" />
            PostPilot
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-[#0a66c2] px-4 py-2 text-sm font-medium text-white hover:bg-[#084d94]"
          >
            Start free
          </Link>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-5xl px-6 py-20">
        <div className="mb-12 text-center">
          <h1 className="mb-3 text-4xl font-bold">Pricing</h1>
          <p className="text-lg text-zinc-600">
            Start free. Upgrade when you need more posts.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-8 ring-1 ring-zinc-200">
            <h3 className="mb-1 text-xl font-semibold">{PLANS.free.name}</h3>
            <div className="mb-6">
              <span className="text-4xl font-bold">${PLANS.free.price}</span>
              <span className="text-zinc-500">/mo</span>
            </div>
            <ul className="mb-8 space-y-3 text-sm">
              {PLANS.free.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/login"
              className="block rounded-lg bg-zinc-900 px-4 py-3 text-center font-medium text-white hover:bg-zinc-800"
            >
              Start free
            </Link>
          </div>

          <div className="rounded-xl bg-[#0a66c2] p-8 text-white ring-2 ring-[#0a66c2]">
            <h3 className="mb-1 text-xl font-semibold">{PLANS.pro.name}</h3>
            <div className="mb-2">
              <span className="text-4xl font-bold">${PLANS.pro.price}</span>
              <span className="text-blue-100">/mo</span>
            </div>
            <p className="mb-6 text-sm text-blue-100">
              Start with a 7-day free trial · cancel anytime
            </p>
            <ul className="mb-8 space-y-3 text-sm">
              {PLANS.pro.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/login"
              className="block rounded-lg bg-white px-4 py-3 text-center font-medium text-[#0a66c2] hover:bg-zinc-100"
            >
              Start 7-day free trial
            </Link>
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-zinc-500">
          Cancel anytime. No long-term contracts. Billing handled by Polar
          (Merchant of Record · they handle VAT worldwide).
        </p>
      </main>
    </div>
  );
}
