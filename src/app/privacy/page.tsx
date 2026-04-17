import Link from "next/link";
import { Sparkles } from "lucide-react";

export const metadata = { title: "Privacy Policy — PostPilot" };

export default function PrivacyPage() {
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
        <h1 className="mb-2 text-3xl font-bold">Privacy Policy</h1>
        <p className="mb-8 text-sm text-zinc-500">
          Last updated: April 2026
        </p>

        <div className="space-y-6 text-zinc-700 leading-relaxed">
          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              1. Who we are
            </h2>
            <p>
              PostPilot (&quot;we&quot;, &quot;us&quot;) operates the website at
              usepostpilot.app and the AI LinkedIn post generation service. For
              questions, contact{" "}
              <a
                href="mailto:hello@usepostpilot.app"
                className="text-[#0a66c2] hover:underline"
              >
                hello@usepostpilot.app
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              2. What we collect
            </h2>
            <ul className="list-disc space-y-1 pl-6">
              <li>
                <b>Account data</b>: your email address (for sign-in via magic
                link)
              </li>
              <li>
                <b>Usage data</b>: topics you generate posts about, generated
                posts you save, and aggregated daily counts (for rate limiting)
              </li>
              <li>
                <b>Billing data</b>: handled entirely by Polar.sh — we never see
                or store your card details. We only store an anonymous Polar
                customer ID linking your account to your subscription.
              </li>
              <li>
                <b>Analytics</b>: anonymous page-view counts via Vercel
                Analytics (no cookies, no tracking across sites)
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              3. How we use your data
            </h2>
            <ul className="list-disc space-y-1 pl-6">
              <li>To run the service (generate posts, enforce daily limits)</li>
              <li>To process subscriptions via Polar.sh (Merchant of Record)</li>
              <li>To send transactional emails (magic links, receipts)</li>
              <li>
                To send occasional product updates (you can unsubscribe in one
                click)
              </li>
            </ul>
            <p className="mt-2">
              We do <b>not</b> sell your data, share it with advertisers, or use
              your generated posts to train AI models.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              4. Sub-processors we use
            </h2>
            <ul className="list-disc space-y-1 pl-6">
              <li>
                <b>Supabase</b> — auth + database (EU region: eu-west-1)
              </li>
              <li>
                <b>Anthropic</b> — Claude API for AI generation. Anthropic does
                not retain your prompts or use them to train models.
              </li>
              <li>
                <b>Vercel</b> — hosting + analytics
              </li>
              <li>
                <b>Polar.sh</b> — billing (Merchant of Record handles all VAT
                worldwide)
              </li>
              <li>
                <b>Resend</b> — transactional + marketing emails
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              5. Your rights (GDPR / CCPA)
            </h2>
            <p>
              You can request a copy of your data, correct it, or delete it
              entirely by emailing hello@usepostpilot.app. Account deletion is
              processed within 7 days and removes all your posts, profile, and
              usage history.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              6. Cookies
            </h2>
            <p>
              We use a single essential cookie to keep you signed in. We do not
              use tracking cookies or third-party advertising cookies.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900">
              7. Changes to this policy
            </h2>
            <p>
              We may update this policy occasionally. Material changes will be
              announced by email at least 14 days in advance.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
