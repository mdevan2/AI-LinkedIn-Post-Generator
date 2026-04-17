import { lemonSqueezySetup } from "@lemonsqueezy/lemonsqueezy.js";

let initialized = false;

export function initLemonSqueezy() {
  if (initialized) return;
  const apiKey = process.env.LS_API_KEY;
  if (!apiKey) throw new Error("LS_API_KEY is not set");
  lemonSqueezySetup({ apiKey });
  initialized = true;
}

export const LS_STORE_ID = process.env.LS_STORE_ID || "";
export const LS_VARIANT_ID_PRO = process.env.LS_VARIANT_ID_PRO || "";
export const LS_WEBHOOK_SECRET = process.env.LS_WEBHOOK_SECRET || "";
