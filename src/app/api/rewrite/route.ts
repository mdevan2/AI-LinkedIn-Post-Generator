import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic, MODEL, LINKEDIN_SYSTEM_PROMPT } from "@/lib/anthropic";
import { PLANS } from "@/lib/plans";

const VALID_INSTRUCTIONS = new Set([
  "punchier",
  "shorter",
  "longer",
  "more-data",
  "less-formal",
  "different-hook",
  "custom",
]);

const INSTRUCTION_HINTS: Record<string, string> = {
  punchier: "Make it punchier and more direct. Cut filler. Stronger verbs.",
  shorter: "Cut this in half. Keep only the strongest insight.",
  longer:
    "Expand this with a concrete example or short story. Aim for ~250 words.",
  "more-data":
    "Add specific numbers, percentages, or named examples to make claims concrete.",
  "less-formal": "Make it sound more casual and human. Less corporate.",
  "different-hook":
    "Keep the body but write a completely different opening hook that stops the scroll.",
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: { content?: string; instruction?: string; custom?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const content = body.content?.trim();
  const instruction = body.instruction ?? "punchier";
  const custom = body.custom?.trim();

  if (!content || content.length < 20) {
    return NextResponse.json({ error: "Post is too short" }, { status: 400 });
  }
  if (!VALID_INSTRUCTIONS.has(instruction)) {
    return NextResponse.json({ error: "Invalid instruction" }, { status: 400 });
  }
  if (instruction === "custom" && (!custom || custom.length < 3)) {
    return NextResponse.json(
      { error: "Custom instruction too short" },
      { status: 400 }
    );
  }

  // Daily limit check (rewrites count toward usage)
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
          error: `Daily limit reached. Upgrade to Pro for unlimited rewrites.`,
        },
        { status: 429 }
      );
    }
  }

  const directive =
    instruction === "custom" ? custom! : INSTRUCTION_HINTS[instruction];

  let rewritten: string;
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
          content: `Here is an existing LinkedIn post:\n\n---\n${content}\n---\n\nRewrite it. Apply this instruction: ${directive}\n\nOutput only the rewritten post body. No explanation.`,
        },
      ],
    });

    const block = message.content.find((b) => b.type === "text");
    rewritten = block && block.type === "text" ? block.text.trim() : "";
    if (!rewritten) throw new Error("Empty response");
  } catch (e) {
    console.error("Rewrite error:", e);
    return NextResponse.json(
      { error: "Rewrite failed. Try again." },
      { status: 500 }
    );
  }

  await supabase.rpc("bump_usage", { p_user: user.id });

  return NextResponse.json({ content: rewritten });
}
