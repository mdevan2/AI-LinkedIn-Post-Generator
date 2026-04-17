import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const URL_FALLBACK = "https://placeholder.supabase.co";
const KEY_FALLBACK = "placeholder-key";

export async function createClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || URL_FALLBACK;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || KEY_FALLBACK;

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component — proxy.ts handles refresh
        }
      },
    },
  });
}

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || URL_FALLBACK;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || KEY_FALLBACK;

  return createServerClient(url, key, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}
