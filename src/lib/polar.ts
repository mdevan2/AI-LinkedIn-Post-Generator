import { Polar } from "@polar-sh/sdk";
import { Webhook } from "standardwebhooks";

let _client: Polar | null = null;

export function getPolar(): Polar {
  if (!_client) {
    const accessToken = process.env.POLAR_ACCESS_TOKEN;
    if (!accessToken) throw new Error("POLAR_ACCESS_TOKEN is not set");
    _client = new Polar({
      accessToken,
      // sandbox / production switched via env
      server:
        process.env.POLAR_SERVER === "production" ? "production" : "sandbox",
    });
  }
  return _client;
}

export const POLAR_PRODUCT_ID_PRO = process.env.POLAR_PRODUCT_ID_PRO || "";
export const POLAR_WEBHOOK_SECRET = process.env.POLAR_WEBHOOK_SECRET || "";

export function getWebhookVerifier(): Webhook {
  if (!POLAR_WEBHOOK_SECRET) {
    throw new Error("POLAR_WEBHOOK_SECRET is not set");
  }
  // Polar uses Standard Webhooks spec. The secret is base64-encoded with `whsec_` prefix.
  return new Webhook(POLAR_WEBHOOK_SECRET);
}
