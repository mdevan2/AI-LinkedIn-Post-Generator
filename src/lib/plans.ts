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
    dailyLimit: Infinity,
    features: [
      "Unlimited AI posts",
      "Priority generation speed",
      "Carousel ideas (coming soon)",
      "Hashtag suggestions",
      "Email support",
    ],
  },
} as const;

export type PlanId = keyof typeof PLANS;
