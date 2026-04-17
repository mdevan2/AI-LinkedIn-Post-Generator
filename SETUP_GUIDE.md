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

## PART 3 — Stripe (15 min)

### 3.1 Account setup

1. Go to **https://stripe.com** → Sign up
2. Activate your account (you'll need business info — for sole proprietorship, your name/address is fine)
3. While Stripe verifies you, you can use **Test Mode** to develop

### 3.2 Create the Pro product

1. **Products → Catalog** → **+ Add product**
2. Name: `PostPilot Pro`
3. Description: `Unlimited LinkedIn posts, hashtags, and rewrites.`
4. **Pricing** section:
   - Recurring
   - Amount: `19.00` USD
   - Billing period: Monthly
5. Click **Save**
6. On the product page, find the **Price ID** (looks like `price_1Pxx...`) — copy it

### 3.3 Get your API keys

1. **Developers → API keys**
2. Make sure you're in **Test mode** for now (toggle top right)
3. Copy **Secret key** (`sk_test_...`)

### 3.4 Set up the webhook (after deploy)

You'll do this AFTER deploying to Vercel because you need the production URL. Skip for now.

For local dev later:
```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
# copy the signing secret it prints (whsec_...)
```

---

## PART 4 — Local Test (10 min)

### 4.1 Create your .env.local

```bash
cd D:\PROJECTS\ideesProjects\postpilot
copy .env.example .env.local
```

Open `.env.local` in any editor and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your-anon-key
SUPABASE_SERVICE_ROLE_KEY=eyJ...your-service-role-key

ANTHROPIC_API_KEY=sk-ant-...your-key

STRIPE_SECRET_KEY=sk_test_...your-key
STRIPE_WEBHOOK_SECRET=          # leave blank until step 5
NEXT_PUBLIC_STRIPE_PRICE_ID_PRO=price_...your-price-id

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
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_PRICE_ID_PRO`
   - `NEXT_PUBLIC_APP_URL` → set to `https://postpilot-YOURNAME.vercel.app` (you'll see your real URL after first deploy)
   - Skip `STRIPE_WEBHOOK_SECRET` for now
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

### 5.4 Set up Stripe webhook

1. Stripe → **Developers → Webhooks → + Add endpoint**
2. **Endpoint URL**: `https://YOUR-VERCEL-URL/api/stripe/webhook`
3. **Events to send** — select these 4:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Click **Add endpoint**
5. On the new endpoint page, **Signing secret** → click "Reveal" → copy
6. Vercel → **Settings → Environment Variables** → add `STRIPE_WEBHOOK_SECRET` = the value you just copied
7. Vercel → **Deployments** → ⋯ → Redeploy

### 5.5 Test end-to-end in production

1. Open your Vercel URL in an **incognito window**
2. Sign up with your real email
3. Generate a post — should work
4. Click **Upgrade to Pro**
5. Use Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC, any ZIP
6. After checkout completes, you should land back on `/dashboard` with the **PRO** badge
7. Generate 4 posts in a row — no daily limit message should appear ✅

---

## PART 6 — Going Live

When you're ready to take real money:

1. Stripe → toggle from **Test Mode** to **Live Mode** (top right)
2. Activate your Stripe account (provide bank details, ID verification)
3. Recreate the **PostPilot Pro** product in Live mode
4. Get the new **live** API keys + price ID + webhook secret
5. Update Vercel env vars with live values
6. Redeploy
7. (Optional) Buy a custom domain at Namecheap or Porkbun (~$12/yr) → add it in Vercel → Settings → Domains
8. Update Supabase Site URL + Stripe webhook URL to the custom domain

You're now live and accepting real payments. 🎉

---

## Troubleshooting

### "Invalid signature" from webhook
The webhook signing secret is wrong. Re-copy from Stripe and redeploy.

### Magic link email not arriving
- Check spam folder
- Supabase Free includes 4 emails/hour SMTP. Set up a custom SMTP (Resend, Postmark) under **Authentication → Emails → SMTP Settings** — recommended before launch.

### "Daily limit reached" but I'm Pro
The webhook didn't fire. Check Stripe → Webhooks → your endpoint → recent deliveries. Re-send the failed `customer.subscription.created` event manually.

### Build fails on Vercel
Most often: a missing env var. Check the build log for the exact name.

### Need help?
Open an issue on the GitHub repo or DM me.
