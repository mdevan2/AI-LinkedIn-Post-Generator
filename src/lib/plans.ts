export const PLANS = {
  free: {
    name: "Free",
    price: 0,
    dailyLimit: 3,
    features: [
      "3 AI posts per day",
      "All tones & lengths",
      "Post history",
    ],
  },
  pro: {
    name: "Pro",
    price: 19,
    annualPrice: 190,
    annualMonthlyEquivalent: 15.83,
    trialDays: 7,
    dailyLimit: Infinity,
    features: [
      "Unlimited AI posts",
      "7-day free trial — cancel anytime",
      "Rewrite presets (punchier, shorter, longer…)",
      "Hashtag suggestions",
      "Priority generation speed",
      "Email support",
    ],
  },
} as const;

export type PlanId = keyof typeof PLANS;
export type BillingPeriod = "monthly" | "annual";

// Admin emails that can access /admin dashboard. Comma-separated.
export const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "s.wideit@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export function isAdmin(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}
