# PostPilot — AI LinkedIn Post Generator

A production-ready SaaS that generates viral LinkedIn posts using Claude.
**Built to make money.** Free tier (3 posts/day) → Pro at $19/mo unlimited.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **Supabase** — auth (magic link + Google) + Postgres + RLS
- **Claude Sonnet 4.5** via Anthropic SDK (with prompt caching → ~90% cheaper)
- **LemonSqueezy** — Merchant of Record billing (worldwide, handles all VAT)
- **Tailwind v4** — styling
- **Lucide** — icons
- Deploys to **Vercel** in one click

---

## 🚀 Setup (≈30 minutes total)

For a click-by-click walkthrough see **`SETUP_GUIDE.md`**.

### 1. Supabase

1. Create a project at https://supabase.com
2. Open **SQL Editor** → run the contents of `supabase/schema.sql`
3. **Authentication → Providers**: enable **Email** (magic link); turn off "Confirm email" for dev
4. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (then your prod URL after deploy)
   - Redirect URLs: add `http://localhost:3000/auth/callback`
5. **Project Settings → API** — copy publishable + secret keys

### 2. Anthropic (Claude API)

1. Get a key at https://console.anthropic.com
2. Add credits ($5 is plenty — caching keeps costs ~$0.001/post)
3. Copy key → `ANTHROPIC_API_KEY`

### 3. LemonSqueezy (billing — worldwide, replaces Stripe for non-US/EU sellers)

1. Sign up at https://www.lemonsqueezy.com → create a Store
2. Switch to **Test mode** (top-right toggle)
3. **Products → New product**: Subscription, "PostPilot Pro", $19/mo
4. Copy the **Variant ID** → `LS_VARIANT_ID_PRO`
5. Copy your **Store ID** from settings → `LS_STORE_ID`
6. **Settings → API → Create API key** → `LS_API_KEY`
7. **Settings → Webhooks** (after Vercel deploy):
   - URL: `https://yourdomain.com/api/billing/webhook`
   - Events: `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_resumed`, `subscription_expired`, `subscription_paused`, `subscription_unpaused`
   - Copy signing secret → `LS_WEBHOOK_SECRET`

### 4. Local dev

```bash
cp .env.example .env.local
# fill in all values
npm install
npm run dev
```

Visit http://localhost:3000 — sign up, generate a post, you're live locally.

### 5. Deploy to Vercel

1. Push this repo to GitHub
2. Go to https://vercel.com/new → import the repo
3. Add **all env vars from `.env.example`** in the Vercel project settings
4. Set `NEXT_PUBLIC_APP_URL` to your prod URL (e.g. `https://postpilot.com`)
5. Deploy
6. Update Supabase **Site URL** + redirect URLs
7. Set up LemonSqueezy webhook (step 3.7 above)

Done. You're live and accepting payments worldwide.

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
- [ ] **Affiliate**: 30% recurring commission for content creators (LemonSqueezy has this built-in)
- [ ] **Lifetime deal** on AppSumo at month 3 for a cash injection

### Pricing experiments to try
- Add a $49/mo Team tier (5 seats, brand voice training)
- Annual plan at 2 months free ($190/year)

### Cost math (per user)
- Claude Sonnet 4.5 with prompt caching: ~$0.001 per post
- A Pro user generating 50 posts/mo costs you ~$0.05
- LemonSqueezy fee: 5% + 50¢ = ~$1.45 per Pro user
- **Net margin per Pro user: ~$17.50/mo** 🚀

---

## File Map

```
src/
├── app/
│   ├── api/
│   │   ├── generate/route.ts       # Claude generation + usage tracking
│   │   ├── rewrite/route.ts        # Rewrite an existing post
│   │   ├── hashtags/route.ts       # Hashtag suggestions (Haiku)
│   │   ├── posts/[id]/route.ts     # Delete a saved post
│   │   └── billing/
│   │       ├── checkout/route.ts   # LS hosted checkout
│   │       ├── portal/route.ts     # LS customer portal
│   │       └── webhook/route.ts    # LS webhook (HMAC SHA256 verified)
│   ├── auth/callback/route.ts      # Supabase OAuth callback
│   ├── dashboard/                  # Authed app (generator + history + rewrite + hashtags)
│   ├── login/page.tsx              # Magic link login
│   ├── pricing/page.tsx
│   ├── page.tsx                    # Landing page
│   └── layout.tsx
├── lib/
│   ├── anthropic.ts                # Claude client + system prompt
│   ├── lemonsqueezy.ts             # LS client init + IDs
│   ├── plans.ts                    # Plan limits config
│   ├── supabase/{client,server,middleware}.ts
│   └── utils.ts
├── proxy.ts                        # Auth refresh (Next.js 16: middleware → proxy)
supabase/schema.sql                 # Run this in Supabase SQL editor
```

## Customizing

- **Different tone/style**: edit `LINKEDIN_SYSTEM_PROMPT` in `src/lib/anthropic.ts`
- **Different price**: change `PLANS.pro.price` in `src/lib/plans.ts` (and the LS variant)
- **Different daily limit**: change `PLANS.free.dailyLimit`
- **Brand colors**: edit `--brand` in `src/app/globals.css`
- **Different niche** (Twitter, blog, email, etc.): clone repo, swap the system prompt + UI labels — same architecture
