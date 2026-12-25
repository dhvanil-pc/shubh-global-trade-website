import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseSettings } from "@/config/server-settings";

/**
 * Keeps the admin login fresh by renewing its cookies. It does not decide who may enter:
 * every admin page and action checks that itself with requireAdmin().
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const connection = getSupabaseSettings();
  if (!connection) return response;

  try {
    const client = createServerClient(connection.url, connection.publishableKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        },
      },
      cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    });
    // Renews the cookies when the login is about to expire; otherwise nothing is sent to Supabase.
    await client.auth.getClaims();
  } catch (error) {
    console.error(
      "[proxy] The admin session could not be refreshed.",
      error instanceof Error ? error.message : error,
    );
  }
  return response;
}

export const config = { matcher: "/admin/:path*" };
