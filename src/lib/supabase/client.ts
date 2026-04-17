import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  // Fallbacks let `next build` prerender pages without crashing when env
  // vars are missing (e.g. CI). The client only works at runtime once you
  // configure real env vars.
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";
  return createBrowserClient(url, key);
}
