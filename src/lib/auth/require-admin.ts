import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ADMIN_ROUTES } from "@/config/admin";
import { getSupabaseSettings } from "@/config/server-settings";
import { createSessionClient } from "@/lib/supabase/server";

export type SignInProblem = "not-admin" | "unavailable";

const loginPath = (problem?: SignInProblem) =>
  problem ? `${ADMIN_ROUTES.login}?problem=${problem}` : ADMIN_ROUTES.login;

/**
 * The gate for every admin page and action. Confirms the login, then confirms the person is listed in
 * admin_users. Anything else, including missing settings, is sent to the login page.
 *
 * getClaims checks the login's signature and expiry here on the server, so no request to Supabase Auth
 * is needed each time (a project with an older shared-secret key still asks Supabase). The admin_users
 * read goes to the database every time, so removing an admin takes effect at once.
 */
export const requireAdmin = cache(async () => {
  const session = await requireLogin();
  const { data: admin, error } = await session.client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", session.userId)
    .maybeSingle();
  if (error) redirect(loginPath("unavailable"));
  if (!admin) redirect(loginPath("not-admin"));
  return session;
});

/**
 * Only the first half of the check: a valid login. It lets a page start reading while requireAdmin() is still
 * asking whether the person is an admin. Never use it without also waiting for requireAdmin().
 */
export const requireLogin = cache(async () => {
  const connection = getSupabaseSettings();
  if (!connection) redirect(loginPath());

  const client = await createSessionClient(connection);
  const { data: auth, error: authError } = await client.auth.getClaims();
  if (authError || !auth) {
    redirect(loginPath(authError?.name === "AuthRetryableFetchError" ? "unavailable" : undefined));
  }

  const { sub: userId, email = "", user_metadata: details } = auth.claims;
  const name = typeof details?.display_name === "string" ? details.display_name : "";
  return { client, connection, userId, email, name };
});
