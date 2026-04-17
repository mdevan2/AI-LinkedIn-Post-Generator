import Link from "next/link";
import { PLANS } from "@/lib/plans";
import {
  Check,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Zap,
  PenLine,
  MousePointerClick,
  Send,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col bg-white text-zinc-900">
      <Nav />
      <Hero />
      <Howitworks />
      <Demo />
      <Features />
      <SocialProof />
      <Pricing />
      <Faq />
      <Cta />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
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
  );
}

function Hero() {
  return (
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
        Stop staring at a blank page. PostPilot drafts scroll-stopping LinkedIn
        posts in your voice — pick a topic, pick a tone, get a polished post in
        eight seconds.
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
        3 free posts/day forever · 7-day Pro trial · cancel anytime
      </p>
    </section>
  );
}

function Howitworks() {
  return (
    <section className="border-t border-zinc-200 bg-white py-16">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-12 text-center text-3xl font-bold">
          From blank page to published post in 60 seconds
        </h2>
        <div className="grid gap-8 sm:grid-cols-3">
          <Step
            num={1}
            icon={<PenLine className="h-5 w-5" />}
            title="Type your idea"
            body="One sentence about what you want to post about. The more specific, the better."
          />
          <Step
            num={2}
            icon={<MousePointerClick className="h-5 w-5" />}
            title="Pick a tone & length"
            body="Six tones — Professional, Storytelling, Contrarian, Educational, Inspirational, Witty. Three lengths."
          />
          <Step
            num={3}
            icon={<Send className="h-5 w-5" />}
            title="Copy & post"
            body="Get a polished post with a scroll-stopping hook. One click to copy or share to LinkedIn."
          />
        </div>
      </div>
    </section>
  );
}

function Step({
  num,
  icon,
  title,
  body,
}: {
  num: number;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0a66c2] text-white">
        {icon}
      </div>
      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#0a66c2]">
        Step {num}
      </div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-zinc-600">{body}</p>
    </div>
  );
}

function Demo() {
  return (
    <section className="border-t border-zinc-200 bg-zinc-50 py-20">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="mb-3 text-center text-3xl font-bold">
          See it in action
        </h2>
        <p className="mb-10 text-center text-zinc-600">
          A 30-second demo of generating a real post.
        </p>
        <div className="overflow-hidden rounded-2xl bg-zinc-200 ring-1 ring-zinc-300 aspect-video flex items-center justify-center">
          <div className="text-center text-zinc-500 text-sm">
            <div className="mb-2 font-medium">Demo video coming soon</div>
            <div className="text-xs">
              In the meantime, try it yourself —{" "}
              <Link href="/login" className="text-[#0a66c2] hover:underline">
                generate your first post free
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="py-20">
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
            title="Six distinct tones"
            body="Professional, storytelling, contrarian, educational, inspirational, witty — match your voice."
          />
        </div>
      </div>
    </section>
  );
}

function SocialProof() {
  return (
    <section className="border-t border-zinc-200 bg-zinc-50 py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-center text-3xl font-bold">
          Built for creators who actually post
        </h2>
        <p className="mb-12 text-center text-zinc-600">
          Real testimonials coming as users come in. Be one of the first.
        </p>
        <div className="grid gap-6 sm:grid-cols-3">
          <Testimonial
            quote="I used to spend 30 minutes per LinkedIn post. Now I do five posts in 5 minutes."
            who="Future early user"
          />
          <Testimonial
            quote="The hook generator alone is worth the $19. My engagement 3×'d in two weeks."
            who="Future early user"
          />
          <Testimonial
            quote="Finally a tool that doesn't make me sound like ChatGPT wrote it."
            who="Future early user"
          />
        </div>
      </div>
    </section>
  );
}

function Testimonial({ quote, who }: { quote: string; who: string }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
      <p className="mb-4 text-zinc-700">&ldquo;{quote}&rdquo;</p>
      <div className="text-sm font-medium text-zinc-500">— {who}</div>
    </div>
  );
}

function Pricing() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-center text-3xl font-bold">
          Simple pricing. Cancel anytime.
        </h2>
        <p className="mb-12 text-center text-zinc-600">
          7-day Pro trial. No card needed for free tier.
        </p>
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
            cta="Start 7-day free trial"
            href="/login"
            highlight
          />
        </div>
        <p className="mt-6 text-center text-sm text-zinc-500">
          Annual plan available — save $38/year ·{" "}
          <Link href="/pricing" className="text-[#0a66c2] hover:underline">
            see all plans
          </Link>
        </p>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="border-t border-zinc-200 bg-zinc-50 py-20">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="mb-10 text-center text-3xl font-bold">
          Frequently asked questions
        </h2>
        <div className="space-y-3">
          <FaqItem
            q="Will the posts sound like ChatGPT wrote them?"
            a="No — we built a custom system prompt with the patterns that work specifically on LinkedIn in 2026 (pattern-interrupt openers, single-sentence paragraphs, specific numbers). The default tones produce content that sounds like a real human professional, not corporate AI fluff."
          />
          <FaqItem
            q="What happens after my 3 free posts today?"
            a="They reset every day at midnight UTC. You can keep using PostPilot free forever at 3 posts/day — no card required, no expiration. Pro removes the limit and adds rewrite + hashtag features."
          />
          <FaqItem
            q="Can I cancel my Pro trial without being charged?"
            a="Yes. Cancel anytime in the customer portal during the 7-day trial and you'll never be charged. Your access continues until the end of the trial."
          />
          <FaqItem
            q="Does PostPilot post automatically to LinkedIn?"
            a="No. We never connect to your LinkedIn account. PostPilot generates the text and you copy/paste it (or use the one-click LinkedIn share button that opens a compose window). This keeps you in full control of every post."
          />
          <FaqItem
            q="Do you use my generated posts to train AI?"
            a="No. Your prompts and outputs are private. We use Anthropic's Claude API which doesn't retain or train on user data."
          />
          <FaqItem
            q="Why $19 and not free with ads?"
            a="Each generation costs us money in AI compute. A small subscription means we can keep the product fast, keep adding features, and never need to add ads or sell your data."
          />
          <FaqItem
            q="Who built this?"
            a="Solo founder from Morocco, building in public. Reply to any of our emails — you'll get a response from a real person, not a bot."
          />
        </div>
      </div>
    </section>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group rounded-lg bg-white px-5 py-4 shadow-sm ring-1 ring-zinc-200">
      <summary className="flex cursor-pointer items-center justify-between font-medium text-zinc-900 [&::-webkit-details-marker]:hidden">
        {q}
        <ChevronDown className="h-5 w-5 text-zinc-400 transition group-open:rotate-180" />
      </summary>
      <p className="mt-3 text-sm leading-relaxed text-zinc-600">{a}</p>
    </details>
  );
}

function Cta() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-3xl rounded-2xl bg-gradient-to-br from-[#0a66c2] to-[#084d94] px-6 py-16 text-center text-white">
        <h2 className="mb-4 text-3xl font-bold">Stop overthinking it.</h2>
        <p className="mb-8 text-lg text-blue-100">
          Generate your first scroll-stopping post in the next 60 seconds.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-lg bg-white px-8 py-4 font-medium text-[#0a66c2] hover:bg-zinc-100"
        >
          Start free →
        </Link>
        <p className="mt-4 text-sm text-blue-100">
          No card · 3 free posts/day · cancel Pro anytime
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-zinc-200 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-sm text-zinc-500 sm:flex-row">
        <div>© {new Date().getFullYear()} PostPilot · Built solo from Morocco</div>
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
