import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    _stripe = new Stripe(key, { apiVersion: "2026-03-25.dahlia" });
  }
  return _stripe;
}

// Backwards-compatible Proxy so existing `stripe.x.y()` calls still work.
export const stripe = new Proxy({} as Stripe, {
  get(_t, prop) {
    const target = getStripe() as unknown as Record<string | symbol, unknown>;
    return target[prop];
  },
});
