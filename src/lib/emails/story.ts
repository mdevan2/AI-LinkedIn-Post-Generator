import { APP_URL } from "@/lib/resend";

export function storyEmail(name?: string | null) {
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

                    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px 0;line-height:1.3;">${greeting} how I built PostPilot in 10 hours</h1>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#3f3f46;">
                      A week of using PostPilot &mdash; quick founder note from me.
                    </p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#3f3f46;">
                      I built this in 10 hours because I was tired of staring at a blank LinkedIn compose window. Every post took 30 minutes of editing. Most flopped anyway.
                    </p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 16px 0;color:#3f3f46;">
                      So I trained Claude on what actually works on LinkedIn in 2026 &mdash; pattern-interrupts, single-sentence paragraphs, ending with a question. Now my posts take 60 seconds and engagement is up 4&times;.
                    </p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      That&apos;s why PostPilot exists. To remove the friction between &ldquo;I have an opinion&rdquo; and &ldquo;published post&rdquo;.
                    </p>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 8px 0;color:#3f3f46;font-weight:600;">
                      Two questions for you:
                    </p>
                    <ol style="font-size:15px;line-height:1.7;color:#3f3f46;padding-left:20px;margin:0 0 24px 0;">
                      <li>What&apos;s missing? What would make this 10&times; better for you?</li>
                      <li>Has it actually saved you time so far?</li>
                    </ol>

                    <p style="font-size:15px;line-height:1.6;margin:0 0 24px 0;color:#3f3f46;">
                      Just hit reply &mdash; I read every one. (And if there&apos;s a feature you&apos;d pay for, I&apos;ll often build it within a week.)
                    </p>

                    <p style="font-size:14px;line-height:1.6;color:#71717a;margin:0;">
                      &mdash; Soufiane, founder of PostPilot
                    </p>
                  </td>
                </tr>
              </table>

              <p style="font-size:12px;color:#a1a1aa;margin-top:24px;">
                <a href="${APP_URL}" style="color:#a1a1aa;">${APP_URL.replace(/^https?:\/\//, "")}</a>
              </p>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
  return {
    subject: "How I built PostPilot in 10 hours (and what I learned)",
    html,
  };
}
