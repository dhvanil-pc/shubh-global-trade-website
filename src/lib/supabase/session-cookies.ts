import type { CookieOptions } from "@supabase/ssr";

/** The login ends when the panel is not used for this long. Each use renews it (at most once an hour). */
const IDLE_SECONDS = 8 * 60 * 60;

/** Scripts in the page cannot read the login, and other websites cannot send it along with a form. */
export const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/** Supabase asks for 400 days. Zero means "delete this cookie" and stays zero. */
export const withIdleLimit = (options: CookieOptions): CookieOptions => ({
  ...options,
  ...COOKIE_OPTIONS,
  maxAge: Math.min(options.maxAge ?? IDLE_SECONDS, IDLE_SECONDS),
});

export const isLoginCookie = (name: string) => /^sb-.+-auth-token/.test(name);
