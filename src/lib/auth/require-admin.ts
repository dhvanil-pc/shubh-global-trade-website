import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ROUTES } from "@/config/routes";
import { getSupabaseSettings } from "@/config/server-settings";
import { createSessionClient } from "@/lib/supabase/server";

export type SignInProblem = "not-admin" | "unavailable";

const loginPath = (problem?: SignInProblem) =>
  problem ? `${ROUTES.adminLogin}?problem=${problem}` : ROUTES.adminLogin;

/**
 * The gate for every admin page and action. Confirms the login with Supabase, then confirms
 * the person is listed in admin_users. Anything else, including missing settings, is sent to the login page.
 */
export const requireAdmin = cache(async () => {
  const connection = getSupabaseSettings();
  if (!connection) redirect(loginPath());

  const client = await createSessionClient(connection);
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) {
    redirect(loginPath(authError?.name === "AuthRetryableFetchError" ? "unavailable" : undefined));
  }

  const { data: admin, error } = await client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", auth.user.id)
    .maybeSingle();
  if (error) redirect(loginPath("unavailable"));
  if (!admin) redirect(loginPath("not-admin"));

  return { client, connection, email: auth.user.email ?? "" };
});
