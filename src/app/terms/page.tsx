import Link from "next/link";
import { Sparkles } from "lucide-react";

export const metadata = { title: "Terms of Service — PostPilot" };

export default function TermsPage() {
  return (
    <div className="flex flex-1 flex-col bg-white text-zinc-900">
      <nav className="border-b border-zinc-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-[#0a66c2]" />
            PostPilot
          </Link>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <h1 className="mb-2 text-3xl font-bold">Terms of Service</h1>
        <p className="mb-8 text-sm text-zinc-500">
          Last updated: April 2026
        </p>

        <div className="space-y-6 text-zinc-700 leading-relaxed">
          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              1. Acceptance
            </h2>
            <p>
              By using PostPilot (the service at usepostpilot.app), you agree to
              these terms. If you don&apos;t agree, please don&apos;t use the
              service.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              2. The service
            </h2>
            <p>
              PostPilot uses Claude (by Anthropic) to generate suggested
              LinkedIn post drafts based on your input. You own the output and
              are responsible for what you publish.
            </p>
            <p className="mt-2">
              We do not guarantee that generated posts will produce any specific
              engagement, follower growth, or business outcome.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              3. Plans &amp; billing
            </h2>
            <ul className="list-disc space-y-1 pl-6">
              <li>
                <b>Free</b>: 3 generations per day, no card required, no
                expiration.
              </li>
              <li>
                <b>Pro</b>: $19/month or $190/year, unlimited generations,
                rewrites, and hashtag suggestions.
              </li>
              <li>
                <b>Trial</b>: Pro includes a 7-day free trial. Cancel anytime
                during the trial without charge.
              </li>
              <li>
                Billing is handled by <b>Polar.sh</b> as Merchant of Record.
                They collect and remit applicable VAT/sales tax for your
                jurisdiction.
              </li>
              <li>
                Subscriptions auto-renew until canceled. You can cancel anytime
                from the customer portal — your access continues until the end
                of the paid period.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              4. Refunds
            </h2>
            <p>
              We offer a 14-day no-questions-asked refund on your first paid
              month or year. Email hello@usepostpilot.app within 14 days of your
              first charge.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              5. Acceptable use
            </h2>
            <p>You agree not to use PostPilot to:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>Generate harassment, hate speech, or disinformation</li>
              <li>Impersonate another person or brand</li>
              <li>
                Generate content for spam, phishing, or fraudulent campaigns
              </li>
              <li>
                Attempt to reverse-engineer the service or extract our prompts
              </li>
              <li>Resell access to your account</li>
            </ul>
            <p className="mt-2">
              Violations may result in account termination without refund.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              6. Disclaimer
            </h2>
            <p>
              The service is provided &quot;as is&quot;. We are not liable for
              indirect, consequential, or incidental damages. Our maximum
              liability is limited to the amount you paid us in the 12 months
              preceding any claim.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              7. Changes
            </h2>
            <p>
              We may update these terms occasionally. Material changes will be
              announced by email at least 14 days in advance. Continued use
              after that constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              8. Contact
            </h2>
            <p>
              Questions: <b>hello@usepostpilot.app</b>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
