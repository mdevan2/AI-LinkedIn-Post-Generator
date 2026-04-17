"use client";

import { useState } from "react";

export default function UpgradeButton({
  plan,
}: {
  plan: "free" | "pro";
}) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    const endpoint =
      plan === "pro" ? "/api/billing/portal" : "/api/billing/checkout";
    const res = await fetch(endpoint, { method: "POST" });
    const { url, error } = await res.json();
    if (error) {
      alert(error);
      setLoading(false);
      return;
    }
    window.location.href = url;
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`rounded-lg px-3 py-1 text-xs font-medium disabled:opacity-50 ${
        plan === "pro"
          ? "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
          : "bg-[#0a66c2] text-white hover:bg-[#084d94]"
      }`}
    >
      {loading
        ? "…"
        : plan === "pro"
          ? "Manage subscription"
          : "Upgrade to Pro"}
    </button>
  );
}
