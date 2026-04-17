import { Resend } from "resend";

let _client: Resend | null = null;

export function getResend(): Resend {
  if (!_client) {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set");
    _client = new Resend(key);
  }
  return _client;
}

// Default to Resend's onboarding sender until you verify your domain in Resend
// dashboard → Domains. Once verified, set RESEND_FROM=hello@usepostpilot.app
export const FROM = process.env.RESEND_FROM ?? "PostPilot <onboarding@resend.dev>";
export const REPLY_TO = process.env.RESEND_REPLY_TO ?? "hello@usepostpilot.app";

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://usepostpilot.app";

/**
 * Returns true if email was actually sent (i.e. RESEND_API_KEY is configured
 * and the send succeeded). Returns false if Resend is not configured (so we
 * don't throw in dev or before the user signs up for Resend).
 */
export async function safeSend(args: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[resend skipped: not configured] would send "${args.subject}" to ${args.to}`);
    return false;
  }
  try {
    const r = getResend();
    const result = await r.emails.send({
      from: FROM,
      to: args.to,
      replyTo: REPLY_TO,
      subject: args.subject,
      html: args.html,
    });
    if (result.error) {
      console.error("Resend send error:", result.error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Resend send threw:", e);
    return false;
  }
}
