import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ADMIN_ROUTES } from "@/config/admin";
import { getSupabaseSettings, type SupabaseSettings } from "@/config/server-settings";
import { LOGIN_ENDED } from "@/lib/admin/photo-rules";
import { failure, type ActionResult } from "@/lib/admin/result";
import { createSessionClient } from "@/lib/supabase/server";

export type SignInProblem = "not-admin" | "unavailable";

/** Somebody who is signed in. Whether it is an admin is a second question. */
interface Session {
  ok: true;
  client: Awaited<ReturnType<typeof createSessionClient>>;
  connection: SupabaseSettings;
  userId: string;
  email: string;
  name: string;
}
interface Nobody {
  ok: false;
  problem?: SignInProblem;
}

/**
 * The first half of the check: a valid login.
 *
 * getClaims checks the login's signature and expiry here on the server, so no request to Supabase Auth
 * is needed each time (a project with an older shared-secret key still asks Supabase).
 */
const findLogin = cache(async (): Promise<Session | Nobody> => {
  const connection = getSupabaseSettings();
  if (!connection) return { ok: false };

  const client = await createSessionClient(connection);
  const { data: auth, error } = await client.auth.getClaims();
  if (error?.name === "AuthRetryableFetchError") {
    console.error(`[admin] The login service did not answer: ${error.message}`);
    return { ok: false, problem: "unavailable" };
  }
  if (error || !auth) return { ok: false };

  const { sub: userId, email = "", user_metadata: details } = auth.claims;
  const name = typeof details?.display_name === "string" ? details.display_name : "";
  return { ok: true, client, connection, userId, email, name };
});

/**
 * The second half: the person is listed in admin_users. This is read from the database every time, so removing
 * an admin takes effect at once.
 */
const findAdmin = cache(async (): Promise<Session | Nobody> => {
  const session = await findLogin();
  if (!session.ok) return session;
  const { data: admin, error } = await session.client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", session.userId)
    .maybeSingle();
  if (error) {
    console.error(`[admin] The list of admins could not be read: ${error.code ?? ""} ${error.message}`);
    return { ok: false, problem: "unavailable" };
  }
  return admin ? session : { ok: false, problem: "not-admin" };
});

function sendToLogin({ problem }: Nobody): never {
  redirect(problem ? `${ADMIN_ROUTES.login}?problem=${problem}` : ADMIN_ROUTES.login);
}

/** The gate for every admin page. Anyone who is not an admin, or a missing setting, ends at the login page. */
export async function requireAdmin(): Promise<Session> {
  const found = await findAdmin();
  return found.ok ? found : sendToLogin(found);
}

/**
 * The same gate for every admin action and upload. It answers in words, because a visit to the login page would
 * throw away what was typed in the form. Nothing can be used before the answer was looked at:
 *
 *   const admin = await admitAdmin();
 *   if (!admin.ok) return admin;
 */
export async function admitAdmin(): Promise<Session | Extract<ActionResult, { ok: false }>> {
  const found = await findAdmin();
  if (found.ok) return found;
  // "Not an admin" is also the answer of the database to a login that is too old.
  return failure(
    found.problem === "unavailable"
      ? "The website did not answer, so nothing was changed. Wait a minute, then try again."
      : LOGIN_ENDED,
  );
}

/**
 * Only the first half of the check. It lets a page start reading while requireAdmin() is still asking whether
 * the person is an admin. Never use it without also waiting for requireAdmin().
 */
export async function requireLogin(): Promise<Session> {
  const found = await findLogin();
  return found.ok ? found : sendToLogin(found);
}

/** The same for an action, which waits for admitAdmin() beside it. Null without a login. */
export async function loginForReading(): Promise<Session | null> {
  const found = await findLogin();
  return found.ok ? found : null;
}
