import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { Sparkles } from "lucide-react";
import PricingCards from "./PricingCards";

export const metadata = { title: "Pricing — PostPilot" };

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
            Start free. 7-day Pro trial. Cancel anytime.
          </p>
        </div>

        <PricingCards
          freePlan={{
            name: PLANS.free.name,
            price: PLANS.free.price,
            features: [...PLANS.free.features],
          }}
          proPlan={{
            name: PLANS.pro.name,
            monthlyPrice: PLANS.pro.price,
            annualPrice: PLANS.pro.annualPrice,
            features: [...PLANS.pro.features],
          }}
        />

        <p className="mt-8 text-center text-sm text-zinc-500">
          Billing handled by Polar (Merchant of Record · they handle VAT
          worldwide). 14-day refund on first charge — no questions asked.
        </p>
      </main>
    </div>
  );
}
