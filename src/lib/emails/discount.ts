import { APP_URL } from "@/lib/resend";

export function discountEmail(name?: string | null) {
  const greeting = name ? `Hey ${name},` : "Hey,";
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

                    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px 0;line-height:1.3;">${greeting} a 30% discount, just for you</h1>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#3f3f46;">
                      You&apos;ve been with us for two weeks &mdash; you clearly like the product but haven&apos;t pulled the trigger on Pro yet.
                    </p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      That&apos;s on me &mdash; the price might be the friction. Here&apos;s a one-time offer to make it easy:
                    </p>

                    <div style="background:linear-gradient(135deg,#0a66c2 0%,#084d94 100%);color:#ffffff;border-radius:12px;padding:24px;text-align:center;margin:0 0 24px 0;">
                      <div style="font-size:14px;opacity:0.85;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;">Code: <span style="background:rgba(255,255,255,0.2);padding:2px 10px;border-radius:4px;">EARLY30</span></div>
                      <div style="font-size:32px;font-weight:700;margin-bottom:4px;">30% off Pro</div>
                      <div style="font-size:14px;opacity:0.85;">First 3 months · $13.30/mo instead of $19</div>
                    </div>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      Apply <b>EARLY30</b> at checkout. Plus your 7-day free trial still applies on top &mdash; no card charged for a week.
                    </p>

                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 16px auto;">
                      <tr>
                        <td style="background:#0a66c2;border-radius:8px;">
                          <a href="${APP_URL}/pricing" style="display:inline-block;padding:14px 28px;color:#ffffff;text-decoration:none;font-weight:500;font-size:15px;">Claim 30% off →</a>
                        </td>
                      </tr>
                    </table>

                    <p style="font-size:13px;line-height:1.6;color:#a1a1aa;margin:0 0 24px 0;text-align:center;">
                      Code expires in 7 days. One use per customer.
                    </p>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:24px 0 0 0;">
                      &mdash; Soufiane
                    </p>

                    <p style="font-size:13px;line-height:1.5;color:#a1a1aa;margin:24px 0 0 0;">
                      P.S. If $19 is genuinely the wrong price, hit reply and tell me what would make sense. I read every email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
  return {
    subject: "A one-time 30% off — last nudge from us",
    html,
  };
}
