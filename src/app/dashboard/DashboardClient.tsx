"use client";

import { useState } from "react";
import {
  Copy,
  Hash,
  Loader2,
  RefreshCw,
  Send,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { PLANS } from "@/lib/plans";

const APP_URL =
  typeof window !== "undefined" ? window.location.origin : "https://usepostpilot.app";

function withWatermark(text: string): string {
  return `${text}\n\n— made with PostPilot · ${APP_URL.replace(/^https?:\/\//, "")}`;
}

function shareToLinkedIn(text: string) {
  // LinkedIn share-offsite + Sharing intent. The text itself can't be
  // pre-filled by URL — LinkedIn dropped that param years ago. Best UX:
  // copy the post (with watermark) to clipboard, then open compose.
  navigator.clipboard.writeText(withWatermark(text));
  window.open("https://www.linkedin.com/feed/?shareActive=true", "_blank");
}

function shareToX(text: string) {
  // X allows pre-filling text via intent URL (limit ~280 chars; we truncate)
  const trimmed = text.length > 220 ? text.slice(0, 217) + "…" : text;
  const fullText = `${trimmed}\n\n→ usepostpilot.app`;
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(fullText)}`;
  window.open(url, "_blank");
}

type Post = {
  id: string;
  topic: string;
  tone: string;
  length: string;
  content: string;
  created_at: string;
};

const TONES = [
  { id: "professional", label: "Professional" },
  { id: "storytelling", label: "Storytelling" },
  { id: "contrarian", label: "Contrarian" },
  { id: "educational", label: "Educational" },
  { id: "inspirational", label: "Inspirational" },
  { id: "witty", label: "Witty" },
];

const LENGTHS = [
  { id: "short", label: "Short" },
  { id: "medium", label: "Medium" },
  { id: "long", label: "Long" },
];

const REWRITE_OPTIONS = [
  { id: "punchier", label: "Punchier" },
  { id: "shorter", label: "Shorter" },
  { id: "longer", label: "Longer" },
  { id: "more-data", label: "More data" },
  { id: "less-formal", label: "Less formal" },
  { id: "different-hook", label: "Different hook" },
];

export default function DashboardClient({
  initialPosts,
  plan,
  usedToday,
}: {
  initialPosts: Post[];
  plan: string;
  usedToday: number;
}) {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [length, setLength] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [output, setOutput] = useState("");
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [used, setUsed] = useState(usedToday);

  // Hashtags
  const [hashtags, setHashtags] = useState<string[] | null>(null);
  const [hashtagsLoading, setHashtagsLoading] = useState(false);

  // Rewrite modal
  const [rewriteOpen, setRewriteOpen] = useState<{
    text: string;
    onApply: (newText: string) => void;
  } | null>(null);

  // Soft paywall modal — shown when free user hits daily limit
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [upgradeLoading, setUpgradeLoading] = useState(false);

  const limit = PLANS[plan as "free" | "pro"]?.dailyLimit ?? 3;
  const remaining =
    limit === Infinity ? "∞" : Math.max(0, limit - used).toString();
  const atLimit = limit !== Infinity && used >= limit;

  async function handleUpgrade() {
    setUpgradeLoading(true);
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const { url, error } = await res.json();
    if (error) {
      alert(error);
      setUpgradeLoading(false);
      return;
    }
    window.location.href = url;
  }

  async function handleGenerate() {
    if (!topic.trim()) {
      setError("What's the post about?");
      return;
    }
    setError("");
    setLoading(true);
    setOutput("");
    setHashtags(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, tone, length }),
      });
      if (!res.ok) {
        const { error } = await res.json();
        setError(error || "Something went wrong");
        return;
      }
      const { content, post } = await res.json();
      setOutput(content);
      if (post) {
        setPosts((prev) => [post, ...prev].slice(0, 20));
        const nextUsed = used + 1;
        setUsed(nextUsed);
        // Open the soft paywall the moment a free user hits the limit
        if (
          plan === "free" &&
          limit !== Infinity &&
          nextUsed >= limit
        ) {
          setPaywallOpen(true);
        }
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleHashtags() {
    if (!output) return;
    setHashtagsLoading(true);
    try {
      const res = await fetch("/api/hashtags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: output }),
      });
      if (res.ok) {
        const { hashtags } = await res.json();
        setHashtags(hashtags);
      }
    } finally {
      setHashtagsLoading(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  async function deletePost(id: string) {
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      {/* Generator */}
      <div className="space-y-6">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Generate a post</h2>
            <span className="text-sm text-zinc-500">
              {remaining} left today
            </span>
          </div>

          <label className="mb-2 block text-sm font-medium text-zinc-700">
            What&apos;s the post about?
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. My biggest lesson from losing my first client, how to hire your first engineer, why most OKRs fail…"
            rows={3}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none"
          />

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">
                Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none"
              >
                {TONES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">
                Length
              </label>
              <div className="flex gap-2">
                {LENGTHS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLength(l.id)}
                    className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium ${
                      length === l.id
                        ? "border-[#0a66c2] bg-blue-50 text-[#0a66c2]"
                        : "border-zinc-300 text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || atLimit}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0a66c2] px-4 py-3 font-medium text-white hover:bg-[#084d94] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Writing…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate post
              </>
            )}
          </button>

          {atLimit && (
            <p className="mt-3 text-center text-sm text-zinc-600">
              You&apos;ve used all {limit} free posts today.{" "}
              <a href="/pricing" className="font-medium text-[#0a66c2]">
                Upgrade to Pro
              </a>{" "}
              for unlimited.
            </p>
          )}
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        {output && (
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold">Your post</h3>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setRewriteOpen({
                      text: output,
                      onApply: (newText) => {
                        setOutput(newText);
                        setHashtags(null);
                      },
                    })
                  }
                  className="flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium hover:bg-zinc-50"
                >
                  <RefreshCw className="h-3 w-3" /> Rewrite
                </button>
                <button
                  onClick={handleHashtags}
                  disabled={hashtagsLoading}
                  className="flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium hover:bg-zinc-50 disabled:opacity-50"
                >
                  {hashtagsLoading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Hash className="h-3 w-3" />
                  )}
                  Hashtags
                </button>
                <button
                  onClick={() =>
                    copyToClipboard(
                      hashtags
                        ? `${output}\n\n${hashtags.join(" ")}`
                        : output
                    )
                  }
                  className="flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium hover:bg-zinc-50"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
                <button
                  onClick={() =>
                    shareToLinkedIn(
                      hashtags
                        ? `${output}\n\n${hashtags.join(" ")}`
                        : output
                    )
                  }
                  title="Copy + open LinkedIn compose"
                  className="flex items-center gap-1 rounded-lg border border-zinc-300 bg-[#0a66c2] px-3 py-1 text-xs font-medium text-white hover:bg-[#084d94]"
                >
                  <Send className="h-3 w-3" /> Post to LinkedIn
                </button>
                <button
                  onClick={() =>
                    shareToX(
                      hashtags
                        ? `${output}\n\n${hashtags.join(" ")}`
                        : output
                    )
                  }
                  title="Tweet this"
                  className="flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium hover:bg-zinc-50"
                >
                  <Share2 className="h-3 w-3" /> X
                </button>
              </div>
            </div>
            <div className="whitespace-pre-wrap rounded-lg bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-800">
              {output}
            </div>
            {hashtags && (
              <div className="mt-3 flex flex-wrap gap-2">
                {hashtags.map((h) => (
                  <span
                    key={h}
                    className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#0a66c2]"
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* History */}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
        <h3 className="mb-4 font-semibold">Recent posts</h3>
        {posts.length === 0 ? (
          <p className="text-sm text-zinc-500">
            Your generated posts will appear here.
          </p>
        ) : (
          <ul className="space-y-3">
            {posts.map((p) => (
              <li
                key={p.id}
                className="rounded-lg border border-zinc-200 p-3 text-sm"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-zinc-500">
                    {p.tone} · {p.length}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() =>
                        setRewriteOpen({
                          text: p.content,
                          onApply: (newText) => {
                            setOutput(newText);
                            setHashtags(null);
                          },
                        })
                      }
                      title="Rewrite"
                      className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                    >
                      <RefreshCw className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => copyToClipboard(p.content)}
                      title="Copy"
                      className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => deletePost(p.id)}
                      title="Delete"
                      className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <p className="line-clamp-3 text-zinc-700">{p.content}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {rewriteOpen && (
        <RewriteModal
          original={rewriteOpen.text}
          onClose={() => setRewriteOpen(null)}
          onApply={(newText) => {
            rewriteOpen.onApply(newText);
            setRewriteOpen(null);
            setUsed((n) => n + 1);
          }}
        />
      )}

      {paywallOpen && (
        <PaywallModal
          loading={upgradeLoading}
          onClose={() => setPaywallOpen(false)}
          onUpgrade={handleUpgrade}
          dailyLimit={limit === Infinity ? 3 : limit}
        />
      )}
    </div>
  );
}

function PaywallModal({
  loading,
  onClose,
  onUpgrade,
  dailyLimit,
}: {
  loading: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  dailyLimit: number;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero */}
        <div className="bg-gradient-to-br from-[#0a66c2] to-[#084d94] p-8 text-white">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
            <Sparkles className="h-3 w-3" />
            7-day free trial · cancel anytime
          </div>
          <h2 className="mb-2 text-2xl font-bold">
            You&apos;re crushing it.
          </h2>
          <p className="text-blue-100">
            You&apos;ve used all {dailyLimit} of today&apos;s free posts.
            Upgrade to Pro for unlimited generations, rewrites, and hashtag
            suggestions.
          </p>
        </div>

        {/* Body */}
        <div className="p-6">
          <ul className="mb-6 space-y-2 text-sm">
            <li className="flex items-start gap-2 text-zinc-700">
              <span className="mt-0.5 text-[#0a66c2]">✓</span>
              <span>
                <b>Unlimited posts</b> — never see this screen again
              </span>
            </li>
            <li className="flex items-start gap-2 text-zinc-700">
              <span className="mt-0.5 text-[#0a66c2]">✓</span>
              <span>
                <b>Rewrite presets</b> — punchier, shorter, longer, different hook
              </span>
            </li>
            <li className="flex items-start gap-2 text-zinc-700">
              <span className="mt-0.5 text-[#0a66c2]">✓</span>
              <span>
                <b>Hashtag suggestions</b> on every post
              </span>
            </li>
            <li className="flex items-start gap-2 text-zinc-700">
              <span className="mt-0.5 text-[#0a66c2]">✓</span>
              <span>
                <b>Priority generation speed</b>
              </span>
            </li>
          </ul>

          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-bold text-zinc-900">$19</span>
              <span className="text-zinc-500">/month after trial</span>
            </div>
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              No card charged today
            </span>
          </div>

          <button
            onClick={onUpgrade}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0a66c2] px-4 py-3 font-medium text-white hover:bg-[#084d94] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Opening checkout…
              </>
            ) : (
              <>Start 7-day free trial →</>
            )}
          </button>

          <button
            onClick={onClose}
            className="mt-2 w-full rounded-lg px-4 py-2 text-sm text-zinc-500 hover:text-zinc-900"
          >
            No thanks, I&apos;ll wait until tomorrow
          </button>
        </div>
      </div>
    </div>
  );
}

function RewriteModal({
  original,
  onClose,
  onApply,
}: {
  original: string;
  onClose: () => void;
  onApply: (newText: string) => void;
}) {
  const [instruction, setInstruction] = useState("punchier");
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function handleRewrite() {
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: original,
          instruction,
          custom: instruction === "custom" ? custom : undefined,
        }),
      });
      if (!res.ok) {
        const { error } = await res.json();
        setError(error || "Rewrite failed");
        return;
      }
      const { content } = await res.json();
      setResult(content);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Rewrite this post</h3>
          <button
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
          <div className="mb-1 text-xs font-semibold text-zinc-500">
            ORIGINAL
          </div>
          <div className="line-clamp-4 whitespace-pre-wrap">{original}</div>
        </div>

        <label className="mb-2 block text-sm font-medium text-zinc-700">
          How should we rewrite it?
        </label>
        <div className="mb-3 flex flex-wrap gap-2">
          {REWRITE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setInstruction(opt.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                instruction === opt.id
                  ? "border-[#0a66c2] bg-blue-50 text-[#0a66c2]"
                  : "border-zinc-300 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            onClick={() => setInstruction("custom")}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              instruction === "custom"
                ? "border-[#0a66c2] bg-blue-50 text-[#0a66c2]"
                : "border-zinc-300 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            Custom…
          </button>
        </div>

        {instruction === "custom" && (
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="e.g. Make it sound like Naval Ravikant"
            className="mb-3 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none"
          />
        )}

        <button
          onClick={handleRewrite}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0a66c2] px-4 py-2.5 font-medium text-white hover:bg-[#084d94] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Rewriting…
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              Rewrite
            </>
          )}
        </button>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {result && (
          <div className="mt-4">
            <div className="mb-1 text-xs font-semibold text-zinc-500">
              REWRITTEN
            </div>
            <div className="whitespace-pre-wrap rounded-lg bg-blue-50/50 p-3 text-sm leading-relaxed text-zinc-800">
              {result}
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => onApply(result)}
                className="flex-1 rounded-lg bg-[#0a66c2] px-4 py-2 text-sm font-medium text-white hover:bg-[#084d94]"
              >
                Use this version
              </button>
              <button
                onClick={() => setResult("")}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
              >
                Try another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
