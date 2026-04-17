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
