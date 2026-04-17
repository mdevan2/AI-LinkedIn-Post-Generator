import { Polar } from "@polar-sh/sdk";
import { Webhook } from "standardwebhooks";

let _client: Polar | null = null;

export function getPolar(): Polar {
  if (!_client) {
    const accessToken = process.env.POLAR_ACCESS_TOKEN;
    if (!accessToken) throw new Error("POLAR_ACCESS_TOKEN is not set");
    _client = new Polar({
      accessToken,
      server:
        process.env.POLAR_SERVER === "production" ? "production" : "sandbox",
    });
  }
  return _client;
}

export const POLAR_PRODUCT_ID_PRO_MONTHLY =
  process.env.POLAR_PRODUCT_ID_PRO || "";

export const POLAR_PRODUCT_ID_PRO_ANNUAL =
  process.env.POLAR_PRODUCT_ID_PRO_ANNUAL || "";

// Back-compat alias for older imports
export const POLAR_PRODUCT_ID_PRO = POLAR_PRODUCT_ID_PRO_MONTHLY;

export const POLAR_WEBHOOK_SECRET = process.env.POLAR_WEBHOOK_SECRET || "";

export function getWebhookVerifier(): Webhook {
  if (!POLAR_WEBHOOK_SECRET) {
    throw new Error("POLAR_WEBHOOK_SECRET is not set");
  }
  // Polar prefixes its signing secret with `polar_whs_` (Standard Webhooks
  // uses `whsec_`). Strip it so the underlying base64-encoded key is what's
  // passed to the verifier.
  const secret = POLAR_WEBHOOK_SECRET.replace(/^polar_whs_/, "");
  return new Webhook(secret);
}
