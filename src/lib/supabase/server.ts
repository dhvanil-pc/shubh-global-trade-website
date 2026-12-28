import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseSettings } from "@/config/server-settings";
import { noteChange } from "@/lib/supabase/cached-reader";
import { COOKIE_OPTIONS, withIdleLimit } from "@/lib/supabase/session-cookies";

/** Every change of the panel passes here, so none can be forgotten. Renewing a login is not one. */
async function fetchAndNote(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const answer = await fetch(input, init);
  const isRead = ["GET", "HEAD"].includes(init?.method ?? "GET");
  if (!isRead && String(input).includes("/rest/v1/")) noteChange();
  return answer;
}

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
    global: { fetch: fetchAndNote },
  });
}
