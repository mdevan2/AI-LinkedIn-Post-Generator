import { APP_URL } from "@/lib/resend";

export function upsellEmail(name?: string | null, postsGenerated?: number) {
  const greeting = name ? `Hey ${name},` : "Hey,";
  const usageLine =
    postsGenerated && postsGenerated >= 3
      ? `You&apos;ve generated ${postsGenerated} posts already — you&apos;re clearly using this. `
      : "";

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#f6f7f9;margin:0;padding:32px 0;color:#18181b;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <td align="center">
              <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
                <tr>
                  <td>
                    <div style="font-size:18px;font-weight:600;color:#0a66c2;margin-bottom:24px;">PostPilot</div>

                    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px 0;line-height:1.3;">${greeting} ready to remove the limits?</h1>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#3f3f46;">
                      ${usageLine}If you&apos;re posting on LinkedIn 3+ times a week, the Free tier is going to start feeling tight.
                    </p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      Pro unlocks:
                    </p>

                    <ul style="font-size:15px;line-height:1.7;color:#3f3f46;padding-left:20px;margin:0 0 24px 0;">
                      <li><b>Unlimited generations</b> — never hit the daily wall</li>
                      <li><b>Rewrite presets</b> — punchier, shorter, longer, different hook</li>
                      <li><b>Hashtag suggestions</b> on every post</li>
                      <li><b>Priority queue</b> — fastest generation when traffic spikes</li>
                    </ul>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      <b>7-day free trial. No card charged for a week.</b> Cancel anytime in one click — your access continues until the end of the trial.
                    </p>

                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 24px auto;">
                      <tr>
                        <td style="background:#0a66c2;border-radius:8px;">
                          <a href="${APP_URL}/dashboard" style="display:inline-block;padding:12px 24px;color:#ffffff;text-decoration:none;font-weight:500;font-size:15px;">Start 7-day free trial →</a>
                        </td>
                      </tr>
                    </table>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:0;">
                      Math: $19/mo &divide; 30 days = ~63&cent; per day. One viral post pays for a year of this.
                    </p>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:24px 0 0 0;">
                      — Soufiane
                    </p>
                  </td>
                </tr>
              </table>

              <p style="font-size:12px;color:#a1a1aa;margin-top:24px;">
                <a href="${APP_URL}/dashboard" style="color:#a1a1aa;">Manage email preferences</a>
              </p>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
  return {
    subject: "PostPilot Pro · 7-day free trial · no card needed today",
    html,
  };
}
