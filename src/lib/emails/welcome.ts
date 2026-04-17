import { APP_URL } from "@/lib/resend";

export function welcomeEmail(name?: string | null) {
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

                    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px 0;line-height:1.3;">${greeting} welcome aboard.</h1>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#3f3f46;">
                      You just unlocked an AI ghostwriter for LinkedIn. Here&apos;s how to get a viral post in the next 60 seconds:
                    </p>

                    <ol style="font-size:15px;line-height:1.7;color:#3f3f46;padding-left:20px;margin:0 0 24px 0;">
                      <li>Pick a topic you actually have an opinion on (not generic — be specific)</li>
                      <li>Try the <b>Storytelling</b> tone first — it gets the highest engagement</li>
                      <li>Use <b>Medium</b> length for daily posting</li>
                      <li>Hit <b>Generate</b>, then click <b>Hashtags</b> for 5 free suggestions</li>
                    </ol>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      The hook is the hardest part — that&apos;s exactly what PostPilot is trained for. Pattern-interrupts, surprising stats, contrarian opens.
                    </p>

                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 24px auto;">
                      <tr>
                        <td style="background:#0a66c2;border-radius:8px;">
                          <a href="${APP_URL}/dashboard" style="display:inline-block;padding:12px 24px;color:#ffffff;text-decoration:none;font-weight:500;font-size:15px;">Generate your first post →</a>
                        </td>
                      </tr>
                    </table>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:0 0 8px 0;">
                      You get 3 free posts per day, forever. When you&apos;re ready for unlimited (and rewrite + hashtag features), Pro is $19/mo with a 7-day free trial.
                    </p>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:24px 0 0 0;">
                      Reply to this email if you have any questions or feedback. I read every one.
                    </p>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:24px 0 0 0;">
                      — Soufiane, founder of PostPilot
                    </p>
                  </td>
                </tr>
              </table>

              <p style="font-size:12px;color:#a1a1aa;margin-top:24px;">
                PostPilot · <a href="${APP_URL}" style="color:#a1a1aa;">${APP_URL.replace(/^https?:\/\//, "")}</a> · Built solo from Morocco
              </p>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
  return {
    subject: "Welcome to PostPilot — your first viral post is 60 seconds away",
    html,
  };
}
