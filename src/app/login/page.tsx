"use client";

import { useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { Sparkles } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [error, setError] = useState("");

  const supabase = useMemo(() => createClient(), []);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setStatus("error");
      setError(error.message);
    } else {
      setStatus("sent");
    }
  }

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 text-lg font-bold"
        >
          <Sparkles className="h-5 w-5 text-[#0a66c2]" />
          PostPilot
        </Link>

        <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
          <h1 className="mb-2 text-2xl font-bold">Welcome</h1>
          <p className="mb-6 text-sm text-zinc-600">
            Sign in to start generating posts. We use a magic link — no password.
          </p>

          {/* Google login — uncomment once Google OAuth is configured in Supabase */}
          {process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED === "true" && (
            <>
              <button
                onClick={handleGoogleLogin}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 font-medium hover:bg-zinc-50"
              >
                <GoogleIcon /> Continue with Google
              </button>
              <div className="my-4 flex items-center gap-2 text-xs text-zinc-400">
                <div className="h-px flex-1 bg-zinc-200" />
                OR
                <div className="h-px flex-1 bg-zinc-200" />
              </div>
            </>
          )}

          {status === "sent" ? (
            <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
              ✓ Check your email for the login link.
            </div>
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm focus:border-[#0a66c2] focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-lg bg-[#0a66c2] px-4 py-2.5 font-medium text-white hover:bg-[#084d94] disabled:opacity-50"
              >
                {status === "sending" ? "Sending…" : "Send magic link"}
              </button>
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500">
          By signing in you agree to our terms.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path
        d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  );
}
