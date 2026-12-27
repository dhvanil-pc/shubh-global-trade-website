import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseSettings } from "@/config/server-settings";
import { COOKIE_OPTIONS, withIdleLimit } from "@/lib/supabase/session-cookies";

/** Supabase client acting as the signed-in person. Row level security applies to everything it does. */
export async function createSessionClient(connection: SupabaseSettings) {
  const cookieStore = await cookies();
  return createServerClient(connection.url, connection.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet)
            cookieStore.set(name, value, withIdleLimit(options));
        } catch {
          // Pages cannot set cookies. src/proxy.ts refreshes the session instead.
        }
      },
    },
    cookieOptions: COOKIE_OPTIONS,
  });
}
