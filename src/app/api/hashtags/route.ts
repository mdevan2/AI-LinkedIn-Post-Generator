import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic, MODEL } from "@/lib/anthropic";

const HASHTAG_SYSTEM_PROMPT = `You suggest LinkedIn hashtags for posts.

Rules:
- Output exactly 5 hashtags, one per line
- Each starts with #
- Mix of broad reach (1-2M+ followers) and niche (10k-100k) for best discovery
- Use proven LinkedIn hashtags (e.g. #Leadership, #Founders, #StartupLife, #ProductManagement)
- No hashtag should exceed 30 characters
- No spaces inside hashtags
- Output ONLY the 5 hashtags, nothing else`;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: { content?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const content = body.content?.trim();
  if (!content || content.length < 20) {
    return NextResponse.json({ error: "Post is too short" }, { status: 400 });
  }

  // Hashtag generation is a free upsell — no usage limit, uses Haiku for cost
  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 200,
      system: [
        {
          type: "text",
          text: HASHTAG_SYSTEM_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content: `Suggest 5 hashtags for this LinkedIn post:\n\n${content}`,
        },
      ],
    });

    const block = message.content.find((b) => b.type === "text");
    const text = block && block.type === "text" ? block.text.trim() : "";

    const hashtags = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.startsWith("#"))
      .map((line) => line.split(/\s+/)[0])
      .slice(0, 5);

    if (hashtags.length === 0) {
      return NextResponse.json(
        { error: "Could not parse hashtags" },
        { status: 500 }
      );
    }

    return NextResponse.json({ hashtags });
  } catch (e) {
    console.error("Hashtag error:", e);
    return NextResponse.json(
      { error: "Hashtag generation failed" },
      { status: 500 }
    );
  }
}
