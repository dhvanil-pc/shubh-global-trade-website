import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_ROUTES } from "@/config/admin";
import { getSupabaseSettings } from "@/config/server-settings";
import { COOKIE_OPTIONS, withIdleLimit } from "@/lib/supabase/session-cookies";

/**
 * Keeps the admin login fresh by renewing its cookies, and sends anyone without a login to the login page
 * before any part of the panel is drawn. It does not decide who may enter: every admin page and action
 * checks that itself with requireAdmin(), and the database checks it again.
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
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, withIdleLimit(options));
          }
        },
      },
      cookieOptions: COOKIE_OPTIONS,
    });
    // Renews the cookies when the login is about to expire; otherwise nothing is sent to Supabase.
    const { data, error } = await client.auth.getClaims();
    const isUnreachable = error?.name === "AuthRetryableFetchError";
    const isPage =
      ["GET", "HEAD"].includes(request.method) && request.nextUrl.pathname !== ADMIN_ROUTES.login;
    if (!data && !isUnreachable && isPage) {
      const toLogin = NextResponse.redirect(new URL(ADMIN_ROUTES.login, request.url));
      for (const cookie of response.cookies.getAll()) toLogin.cookies.set(cookie);
      return toLogin;
    }
  } catch (error) {
    console.error(
      "[proxy] The admin session could not be refreshed.",
      error instanceof Error ? error.message : error,
    );
  }
  return response;
}

export const config = { matcher: "/sgtadmin/:path*" };
