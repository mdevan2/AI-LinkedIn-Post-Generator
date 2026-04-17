# PostPilot — Step-by-Step Setup Guide

This is the click-by-click walkthrough for getting PostPilot live and accepting payments.
Total time: **~45 minutes** (most of it waiting for emails to arrive).

You'll need to sign up for 3 services (all have free tiers):
1. **Supabase** — database + auth (free up to 50k users)
2. **Anthropic** — Claude API ($5 minimum credit, ~5000 posts)
3. **Stripe** — payments (free, takes 2.9% per transaction)

Then deploy to **Vercel** (free).

---

## PART 1 — Supabase (15 min)

### 1.1 Create your account & project

1. Go to **https://supabase.com**
2. Click **"Start your project"** (top right)
3. Sign in with GitHub (easiest) or email
4. Click **"New project"**
5. Fill in:
   - **Organization** — pick your default
   - **Name** — `postpilot`
   - **Database Password** — click **Generate a password**, then **COPY IT** to a password manager (you can't see it again)
   - **Region** — pick closest to your users (e.g. `East US (North Virginia)` for North America)
   - **Pricing Plan** — Free
6. Click **"Create new project"**
7. Wait ~2 minutes for it to provision

### 1.2 Run the database schema

1. In your project, click **SQL Editor** (left sidebar, looks like `</>`)
2. Click **"+ New query"**
3. Open `supabase/schema.sql` from the PostPilot repo, copy ALL of it
4. Paste into the Supabase SQL editor
5. Click **"Run"** (bottom right) or press `Ctrl+Enter`
6. You should see `Success. No rows returned`

✅ **Verify**: click **Table Editor** (left sidebar). You should see 3 tables: `profiles`, `posts`, `usage_daily`.

### 1.3 Configure email auth

1. Click **Authentication** (left sidebar) → **Providers**
2. **Email** should already be enabled — confirm it is
3. Scroll down to **"Confirm email"** — turn this **OFF** for development (so magic links work instantly without confirmation friction). You can re-enable later.
4. Click **Save**

### 1.4 (Optional) Configure Google login

Skip this for now if you want — magic link is enough to launch.

If you want Google sign-in:
1. Go to https://console.cloud.google.com → Create project → "OAuth consent screen"
2. Configure as External, fill in app name + your email
3. Create **OAuth client ID**, type = Web application
4. Authorized redirect URIs: `https://YOUR-PROJECT-ID.supabase.co/auth/v1/callback`
5. Copy Client ID + Client Secret
6. Back in Supabase: **Authentication → Providers → Google** → paste both → Save

### 1.5 Set redirect URLs

1. **Authentication → URL Configuration**
2. **Site URL**: `http://localhost:3000`
3. **Redirect URLs** — click "Add URL" and add:
   - `http://localhost:3000/auth/callback`
4. Click **Save**

(You'll add your production URL here later, after Vercel deploy.)

### 1.6 Copy your API keys

1. Click **Project Settings** (gear icon, bottom left) → **API**
2. Copy these three values into a temporary note:
   - **Project URL** → e.g. `https://xxxxxxxxxxx.supabase.co`
   - **anon / public key** → starts with `eyJ...` (long)
   - **service_role secret key** → starts with `eyJ...` (longer, click "Reveal")

⚠️ The `service_role` key bypasses Row Level Security. **Never** put it in client code or commit it to git.

---

## PART 2 — Anthropic (5 min)

1. Go to **https://console.anthropic.com**
2. Sign up (Google or email)
3. Once in: top right → **Settings** → **Plans & Billing** → add a payment method
4. Add **$5 credit** (this is plenty — caching makes posts cost ~$0.001 each)
5. Top right → **Settings** → **API Keys** → **Create Key**
6. Name it `postpilot-prod`, copy the key (starts with `sk-ant-...`)

⚠️ You can only see the key once. Save it.

---

## PART 3 — LemonSqueezy (10 min)

> **Why not Stripe?** Stripe doesn't accept sellers from many countries (Morocco, etc).
> LemonSqueezy is a **Merchant of Record** — they collect, remit, and report all global VAT/sales tax for you. Available worldwide. Standard choice for solo SaaS founders outside the US/EU.
> Fee: 5% + 50¢ per transaction (vs Stripe's 2.9% + 30¢, but LS handles all tax compliance).

### 3.1 Account + Store

1. Sign up at **https://www.lemonsqueezy.com**
2. Create a **Store** (you'll be prompted) — name it `PostPilot`
3. Fill in your business details (your name + Morocco address is fine for sole proprietor)
4. Add **payout details** (Wise or local bank — Wise is fastest for Morocco)
5. Note your **Store ID** at https://app.lemonsqueezy.com/settings/stores (it's the small number next to the store name)

### 3.2 Switch to test mode

Top right header → toggle **"Test mode"** ON (orange badge). Real cards won't be charged.

### 3.3 Create the Pro product

1. **Store → Products** → **+ New product**
2. **Name**: `PostPilot Pro`
3. **Type**: Subscription
4. **Description**: `Unlimited AI-generated LinkedIn posts, hashtags, and rewrites.`
5. **Variant** (default): Price `$19.00` USD, **Renewal interval**: Monthly
6. Click **Publish** (top right)
7. Open the product → **Variants** tab → copy the **Variant ID** (a number, e.g. `123456`)

### 3.4 Get your API key

1. Open https://app.lemonsqueezy.com/settings/api
2. Click **+ Create API key**
3. Name: `postpilot`
4. Copy the key (you'll only see it once) — looks like `eyJ0eXAiOiJKV1QiLCJh...`

### 3.5 Set up the webhook (after Vercel deploy)

Skip until you have a public URL from Vercel. We'll do this in step 5.4.

---

## PART 4 — Local Test (10 min)

### 4.1 Create your .env.local

```bash
cd D:\PROJECTS\ideesProjects\postpilot
copy .env.example .env.local      # Windows
# or: cp .env.example .env.local  # macOS/Linux
```

Open `.env.local` in any editor and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your-anon-key
SUPABASE_SERVICE_ROLE_KEY=eyJ...your-service-role-key

ANTHROPIC_API_KEY=sk-ant-...your-key

LS_API_KEY=eyJ0eXAi...your-lemonsqueezy-api-key
LS_STORE_ID=12345              # your store id (number)
LS_VARIANT_ID_PRO=67890        # the Pro variant id (number)
LS_WEBHOOK_SECRET=             # leave blank until step 5.4

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4.2 Run it

```bash
npm run dev
```

Open http://localhost:3000

### 4.3 Test the flow

1. Click **Start free** → enter your email → check inbox → click magic link → you should land on `/dashboard`
2. Type a topic ("How to hire your first engineer"), pick a tone, click **Generate post**
3. You should see a generated post appear within ~5 seconds
4. Click **Hashtags** — should see 5 hashtags
5. Click **Rewrite** → pick "Punchier" → Rewrite → "Use this version"
6. Click **Copy** — paste somewhere to verify

✅ If all of that works, you're ready to deploy.

---

## PART 5 — Deploy to Vercel (10 min)

### 5.1 Import the repo

1. Go to **https://vercel.com** → Sign up (with GitHub)
2. Click **Add New… → Project**
3. Find `postpilot` in your GitHub repos → click **Import**
4. Framework Preset: **Next.js** (auto-detected)
5. **Environment Variables** — click "Add" for each variable from your `.env.local` (paste exactly):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ANTHROPIC_API_KEY`
   - `LS_API_KEY`
   - `LS_STORE_ID`
   - `LS_VARIANT_ID_PRO`
   - `NEXT_PUBLIC_APP_URL` → set to `https://postpilot-YOURNAME.vercel.app` (you'll see your real URL after first deploy)
   - Skip `LS_WEBHOOK_SECRET` for now
6. Click **Deploy**
7. Wait ~2 minutes

### 5.2 Update `NEXT_PUBLIC_APP_URL`

1. After deploy, copy your real URL (e.g. `https://postpilot-abc123.vercel.app`)
2. Vercel → **Settings → Environment Variables** → edit `NEXT_PUBLIC_APP_URL` → save
3. Click **Deployments** → most recent → ⋯ → **Redeploy**

### 5.3 Update Supabase redirect URLs

1. Supabase → **Authentication → URL Configuration**
2. Change **Site URL** to your Vercel URL
3. Add to **Redirect URLs**: `https://YOUR-VERCEL-URL/auth/callback`
4. Save

### 5.4 Set up LemonSqueezy webhook

1. Open https://app.lemonsqueezy.com/settings/webhooks → **+ New webhook**
2. **Callback URL**: `https://YOUR-VERCEL-URL/api/billing/webhook`
3. **Signing secret**: click **Generate** (or pick your own random string) — copy it
4. **Events to send** — select these:
   - `subscription_created`
   - `subscription_updated`
   - `subscription_cancelled`
   - `subscription_resumed`
   - `subscription_expired`
   - `subscription_paused`
   - `subscription_unpaused`
5. Click **Save**
6. Vercel → **Settings → Environment Variables** → add `LS_WEBHOOK_SECRET` = the value from step 3
7. Vercel → **Deployments** → ⋯ → Redeploy

### 5.5 Test end-to-end in production

1. Open your Vercel URL in an **incognito window**
2. Sign up with your real email
3. Generate a post — should work
4. Click **Upgrade to Pro** → you'll be redirected to LemonSqueezy hosted checkout
5. Use a LemonSqueezy **test card**: `4242 4242 4242 4242`, any future expiry, any CVC
6. After checkout completes, you should land back on `/dashboard` with the **PRO** badge
7. Generate 4 posts in a row — no daily limit message should appear ✅

---

## PART 6 — Going Live

When you're ready to take real money:

1. LemonSqueezy → toggle off **Test mode** (top right)
2. Confirm your store is approved (LS reviews new stores within 1-2 days)
3. The same Pro variant works in live mode — no need to recreate
4. The webhook on the same endpoint will start receiving live events
5. (Optional) Buy a custom domain at Namecheap or Porkbun (~$12/yr) → add it in Vercel → Settings → Domains
6. Update Supabase Site URL + LemonSqueezy webhook URL to the custom domain

You're now live and accepting real payments. 🎉

---

## Troubleshooting

### "Invalid signature" from webhook
The webhook signing secret is wrong. Re-copy from LemonSqueezy webhook settings and redeploy.

### Magic link email not arriving
- Check spam folder
- Supabase Free includes 4 emails/hour SMTP. Set up a custom SMTP (Resend, Postmark) under **Authentication → Emails → SMTP Settings** — recommended before launch.

### "Daily limit reached" but I'm Pro
The webhook didn't fire. Check LemonSqueezy → Settings → Webhooks → click your webhook → "Logs" tab to see recent deliveries. Re-send the failed `subscription_created` event manually.

### Build fails on Vercel
Most often: a missing env var. Check the build log for the exact name.

### Need help?
Open an issue on the GitHub repo or DM me.
