"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";

type FreePlan = { name: string; price: number; features: string[] };
type ProPlan = {
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
};

export default function PricingCards({
  freePlan,
  proPlan,
}: {
  freePlan: FreePlan;
  proPlan: ProPlan;
}) {
  const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
  const annualPerMonth = (proPlan.annualPrice / 12).toFixed(2);
  const annualSavings = proPlan.monthlyPrice * 12 - proPlan.annualPrice;

  return (
    <div>
      {/* Period toggle */}
      <div className="mb-8 flex justify-center">
        <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 p-1">
          <button
            onClick={() => setPeriod("monthly")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              period === "monthly"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setPeriod("annual")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              period === "annual"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            Annual
            <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
              Save ${annualSavings}
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Free */}
        <div className="rounded-xl bg-white p-8 ring-1 ring-zinc-200">
          <h3 className="mb-1 text-xl font-semibold">{freePlan.name}</h3>
          <div className="mb-6">
            <span className="text-4xl font-bold">${freePlan.price}</span>
            <span className="text-zinc-500">/mo</span>
          </div>
          <ul className="mb-8 space-y-3 text-sm">
            {freePlan.features.map((f) => (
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

        {/* Pro */}
        <div className="rounded-xl bg-[#0a66c2] p-8 text-white ring-2 ring-[#0a66c2]">
          <h3 className="mb-1 text-xl font-semibold">{proPlan.name}</h3>
          <div className="mb-2">
            {period === "monthly" ? (
              <>
                <span className="text-4xl font-bold">
                  ${proPlan.monthlyPrice}
                </span>
                <span className="text-blue-100">/mo</span>
              </>
            ) : (
              <>
                <span className="text-4xl font-bold">${annualPerMonth}</span>
                <span className="text-blue-100">/mo</span>
                <div className="text-sm text-blue-100">
                  ${proPlan.annualPrice} billed yearly · save 2 months
                </div>
              </>
            )}
          </div>
          <p className="mb-6 text-sm text-blue-100">
            Start with a 7-day free trial · cancel anytime
          </p>
          <ul className="mb-8 space-y-3 text-sm">
            {proPlan.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          <Link
            href={`/login?upgrade=${period}`}
            className="block rounded-lg bg-white px-4 py-3 text-center font-medium text-[#0a66c2] hover:bg-zinc-100"
          >
            Start 7-day free trial
          </Link>
        </div>
      </div>
    </div>
  );
}
