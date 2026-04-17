import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic, MODEL, LINKEDIN_SYSTEM_PROMPT } from "@/lib/anthropic";
import { PLANS } from "@/lib/plans";

const VALID_TONES = new Set([
  "professional",
  "storytelling",
  "contrarian",
  "educational",
  "inspirational",
  "witty",
]);
const VALID_LENGTHS = new Set(["short", "medium", "long"]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: { topic?: string; tone?: string; length?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const topic = body.topic?.trim();
  const tone = body.tone ?? "professional";
  const length = body.length ?? "medium";

  if (!topic || topic.length < 3) {
    return NextResponse.json({ error: "Topic too short" }, { status: 400 });
  }
  if (topic.length > 1000) {
    return NextResponse.json({ error: "Topic too long" }, { status: 400 });
  }
  if (!VALID_TONES.has(tone)) {
    return NextResponse.json({ error: "Invalid tone" }, { status: 400 });
  }
  if (!VALID_LENGTHS.has(length)) {
    return NextResponse.json({ error: "Invalid length" }, { status: 400 });
  }

  // Check plan & daily limit
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();

  const plan = (profile?.plan ?? "free") as "free" | "pro";
  const limit = PLANS[plan].dailyLimit;

  if (limit !== Infinity) {
    const today = new Date().toISOString().slice(0, 10);
    const { data: usage } = await supabase
      .from("usage_daily")
      .select("count")
      .eq("user_id", user.id)
      .eq("day", today)
      .maybeSingle();
    if ((usage?.count ?? 0) >= limit) {
      return NextResponse.json(
        {
          error: `Daily limit reached (${limit} posts). Upgrade to Pro for unlimited.`,
        },
        { status: 429 }
      );
    }
  }

  // Generate with Claude — system prompt cached for cost savings
  let content: string;
  try {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: [
        {
          type: "text",
          text: LINKEDIN_SYSTEM_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content: `Topic: ${topic}\nTone: ${tone}\nLength: ${length}\n\nWrite the LinkedIn post now. Output only the post body.`,
        },
      ],
    });

    const block = message.content.find((b) => b.type === "text");
    content = block && block.type === "text" ? block.text.trim() : "";
    if (!content) throw new Error("Empty response");
  } catch (e) {
    console.error("Anthropic error:", e);
    return NextResponse.json(
      { error: "AI generation failed. Try again." },
      { status: 500 }
    );
  }

  // Save post + bump usage (in parallel)
  const [insertResult] = await Promise.all([
    supabase
      .from("posts")
      .insert({
        user_id: user.id,
        topic,
        tone,
        length,
        content,
      })
      .select("id, topic, tone, length, content, created_at")
      .single(),
    supabase.rpc("bump_usage", { p_user: user.id }),
  ]);

  return NextResponse.json({
    content,
    post: insertResult.data,
  });
}
