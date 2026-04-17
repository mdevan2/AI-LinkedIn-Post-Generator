# PostPilot — AI LinkedIn Post Generator

A production-ready SaaS that generates viral LinkedIn posts using Claude.
**Built to make money.** Free tier (3 posts/day) → Pro at $19/mo unlimited.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **Supabase** — auth (Google + magic link) + Postgres + RLS
- **Claude Sonnet 4.5** via Anthropic SDK (with prompt caching → ~90% cheaper)
- **Stripe** — subscription billing + webhooks
- **Tailwind v4** — styling
- **Lucide** — icons
- Deploys to **Vercel** in one click

---

## 🚀 Setup (≈30 minutes total)

### 1. Supabase

1. Create a project at https://supabase.com
2. Open **SQL Editor** → run the contents of `supabase/schema.sql`
3. **Authentication → Providers**:
   - Enable **Email** (magic link)
   - (Optional) Enable **Google** — add your Google OAuth client ID/secret
4. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (then your prod URL after deploy)
   - Redirect URLs: add `http://localhost:3000/auth/callback` and your prod equivalent
5. **Project Settings → API** — copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose)

### 2. Anthropic (Claude API)

1. Get a key at https://console.anthropic.com
2. Add credits ($5 is plenty to start — caching keeps costs ~$0.001/post)
3. Copy key → `ANTHROPIC_API_KEY`

### 3. Stripe

1. Create account at https://stripe.com
2. **Products → New Product**: "PostPilot Pro", $19/mo recurring
3. Copy the **price ID** (`price_…`) → `NEXT_PUBLIC_STRIPE_PRICE_ID_PRO`
4. **Developers → API Keys**: copy secret key → `STRIPE_SECRET_KEY`
5. **Developers → Webhooks → Add endpoint**:
   - URL (after deploy): `https://yourdomain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.created`,
     `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy signing secret → `STRIPE_WEBHOOK_SECRET`

### 4. Local dev

```bash
cp .env.example .env.local
# fill in all values
npm install
npm run dev
```

Visit http://localhost:3000 — sign up, generate a post, you're live locally.

For testing Stripe webhooks locally:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### 5. Deploy to Vercel

1. Push this repo to GitHub
2. Go to https://vercel.com/new → import the repo
3. Add **all env vars from `.env.example`** in the Vercel project settings
4. Set `NEXT_PUBLIC_APP_URL` to your prod URL (e.g. `https://postpilot.com`)
5. Deploy
6. Update Supabase **Site URL** + redirect URLs
7. Update Stripe **webhook URL** to prod

Done. You're live and accepting payments.

---

## 💰 Make Money — Launch Plan

### Week 1 — Soft launch
- [ ] Post on **Indie Hackers** with a build-in-public story
- [ ] Tweet a demo video (~30s) on **X** — tag accounts in the LinkedIn-creator space
- [ ] DM 20 LinkedIn power users — offer free Pro for 3 months in exchange for feedback
- [ ] Set up basic analytics (Plausible or Vercel Analytics)

### Week 2 — Public launch
- [ ] **Product Hunt** launch (Tuesday 12:01am PST) — line up upvoters in advance
- [ ] Cross-post to **r/Entrepreneur**, **r/sidehustle**, **r/Marketing**
- [ ] Email anyone who signed up free → upgrade offer with discount code
- [ ] Submit to https://saashub.com, https://alternativeto.net, https://saaslist.io

### Ongoing growth
- [ ] **SEO**: blog posts targeting "linkedin post generator", "linkedin hook examples", etc.
- [ ] **Affiliate**: 30% recurring commission for content creators
- [ ] **Lifetime deal** on AppSumo at month 3 for a cash injection

### Pricing experiments to try
- Add a $49/mo Team tier (5 seats, brand voice training)
- Annual plan at 2 months free ($190/year)

### Cost math (per user)
- Claude Sonnet 4.5 with prompt caching: ~$0.001 per post
- A Pro user generating 50 posts/mo costs you ~$0.05
- Margin per Pro user: **~$18.95/mo** 🚀

---

## File Map

```
src/
├── app/
│   ├── api/
│   │   ├── generate/route.ts       # Claude generation + usage tracking
│   │   ├── posts/[id]/route.ts     # Delete a saved post
│   │   └── stripe/
│   │       ├── checkout/route.ts   # Create Stripe checkout session
│   │       └── webhook/route.ts    # Sync subscription state
│   ├── auth/callback/route.ts      # Supabase OAuth callback
│   ├── dashboard/                  # Authed app (generator + history)
│   ├── login/page.tsx              # Magic link + Google login
│   ├── pricing/page.tsx
│   ├── page.tsx                    # Landing page
│   └── layout.tsx
├── lib/
│   ├── anthropic.ts                # Claude client + system prompt
│   ├── plans.ts                    # Plan limits config
│   ├── stripe.ts                   # Stripe client
│   ├── supabase/{client,server,middleware}.ts
│   └── utils.ts
├── proxy.ts                        # Auth refresh (Next.js 16: middleware → proxy)
supabase/schema.sql                 # Run this in Supabase SQL editor
```

## Customizing

- **Different tone/style**: edit `LINKEDIN_SYSTEM_PROMPT` in `src/lib/anthropic.ts`
- **Different price**: change `PLANS.pro.price` in `src/lib/plans.ts`
- **Different daily limit**: change `PLANS.free.dailyLimit`
- **Brand colors**: edit `--brand` in `src/app/globals.css`
- **Different niche** (Twitter, blog, email, etc.): clone repo, swap the system prompt + UI labels — same architecture
