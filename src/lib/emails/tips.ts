import { APP_URL } from "@/lib/resend";

export function tipsEmail(name?: string | null) {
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

                    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px 0;line-height:1.3;">${greeting} 5 hooks that always go viral on LinkedIn</h1>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#3f3f46;">
                      You&apos;ve generated a few posts now. Here&apos;s what we&apos;ve learned from analyzing thousands of high-performing LinkedIn posts:
                    </p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 8px 0;color:#3f3f46;"><b>1. The contrarian hook</b></p>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#71717a;font-style:italic;">&quot;Everyone&apos;s wrong about morning routines.&quot;</p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 8px 0;color:#3f3f46;"><b>2. The specific number</b></p>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#71717a;font-style:italic;">&quot;I lost $43,201 building the wrong product. Here&apos;s the lesson.&quot;</p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 8px 0;color:#3f3f46;"><b>3. The pattern interrupt</b></p>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#71717a;font-style:italic;">&quot;Stop networking. Do this instead.&quot;</p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 8px 0;color:#3f3f46;"><b>4. The story opener</b></p>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#71717a;font-style:italic;">&quot;3 years ago I was sleeping on a friend&apos;s couch. Last week I closed a $2M round.&quot;</p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 8px 0;color:#3f3f46;"><b>5. The curiosity gap</b></p>
                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#71717a;font-style:italic;">&quot;The 6-word email that landed our biggest client.&quot;</p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      Try the <b>Contrarian</b> tone in PostPilot — it produces hook #1 reliably. The <b>Storytelling</b> tone leans into hook #4.
                    </p>

                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 24px auto;">
                      <tr>
                        <td style="background:#0a66c2;border-radius:8px;">
                          <a href="${APP_URL}/dashboard" style="display:inline-block;padding:12px 24px;color:#ffffff;text-decoration:none;font-weight:500;font-size:15px;">Try a contrarian hook now →</a>
                        </td>
                      </tr>
                    </table>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:24px 0 0 0;">
                      — Soufiane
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
    subject: "5 LinkedIn hooks that always go viral",
    html,
  };
}
