"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { getSupabaseSettings } from "@/config/server-settings";
import { failure, type ActionResult } from "@/lib/admin/result";
import { INVALID } from "@/lib/admin/save-item";
import { countLogin, passwordChecks } from "@/lib/auth/login-limit";
import { admitAdmin } from "@/lib/auth/require-admin";
import { createVisitorClient } from "@/lib/supabase/cached-reader";
import { createSessionClient } from "@/lib/supabase/server";
import { isLoginCookie } from "@/lib/supabase/session-cookies";
import { loginSchema } from "@/schemas/catalog";
import { passwordSchema, profileSchema } from "@/schemas/site";

/** The same words for an unknown address, a wrong password and a login that is not an admin. */
const WRONG_LOGIN = "The email address or password is not correct.";
const UNREACHABLE = "The login service cannot be reached. Try again in a few minutes.";
const TOO_MANY = "Too many tries. Wait 15 minutes, then try again.";

export async function signIn(input: unknown) {
  const connection = getSupabaseSettings();
  if (!connection) return failure("The admin panel is not set up yet.");
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return failure("Enter your email address and password.");
  const attempt = await countLogin(parsed.data.email);
  if (!attempt.isAllowed) return failure(TOO_MANY);

  const client = await createSessionClient(connection);
  const { data, error } = await client.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.name === "AuthRetryableFetchError") {
      // No password was checked, so this was no wrong try.
      attempt.takeBack();
      return failure(UNREACHABLE);
    }
    return failure(error.status === 429 ? TOO_MANY : WRONG_LOGIN);
  }
  const { data: admin, error: unread } = await client
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await endLogin(client);
    return failure(unread ? UNREACHABLE : WRONG_LOGIN);
  }
  attempt.succeeded();
  redirect(ADMIN_ROUTES.home);
}

/** Ends the login at Supabase, and removes its cookies here even when Supabase cannot be reached. */
async function endLogin(client: Awaited<ReturnType<typeof createSessionClient>>) {
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) console.error(`[admin] The login could not be ended at Supabase: ${error.message}`);
  const cookieStore = await cookies();
  for (const { name } of cookieStore.getAll()) if (isLoginCookie(name)) cookieStore.delete(name);
}

export async function signOut() {
  const connection = getSupabaseSettings();
  if (connection) await endLogin(await createSessionClient(connection));
  redirect(ADMIN_ROUTES.login);
}

/** The name is part of the login, so the login is renewed to carry the new one. */
export async function saveDisplayName(input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client } = admin;
  const { data } = profileSchema.safeParse(input);
  if (!data) return failure(INVALID);
  const { error } = await client.auth.updateUser({ data: { display_name: data.displayName } });
  if (error) {
    console.error(`[admin] The name was not saved: ${error.message}`);
    return failure("Your name was not saved. Try again.");
  }
  await client.auth.refreshSession();
  revalidatePath(ADMIN_ROUTES.home, "layout");
  return { ok: true, data: undefined };
}

const PASSWORD_PROBLEMS: Record<string, string> = {
  same_password: "The new password is the same as the old one. Choose another one.",
  weak_password: "This password is easy to guess. Choose a longer one.",
  over_request_rate_limit: "Too many tries. Wait a few minutes, then try again.",
};

/** Asks for the current password first, so an open screen alone is not enough to take over the login. */
export async function changePassword(input: unknown): Promise<ActionResult> {
  const admin = await admitAdmin();
  if (!admin.ok) return admin;
  const { client, connection, email, userId } = admin;
  const { data } = passwordSchema.safeParse(input);
  if (!data) return failure(INVALID);

  if (!passwordChecks(userId)) return failure(TOO_MANY);
  const checker = createVisitorClient(connection);
  const { error: wrong } = await checker.auth.signInWithPassword({ email, password: data.current });
  if (wrong?.name === "AuthRetryableFetchError") {
    passwordChecks.takeBack(userId);
    return failure(UNREACHABLE);
  }
  if (wrong) return failure(PASSWORD_PROBLEMS[wrong.code ?? ""] ?? "The current password is not correct.");
  passwordChecks.forget(userId);
  await checker.auth.signOut({ scope: "local" });

  // Supabase checks the current password once more when that is switched on there.
  const { error } = await client.auth.updateUser({ password: data.next, current_password: data.current });
  if (error) {
    console.error(`[admin] The password was not changed: ${error.code ?? ""} ${error.message}`);
    return failure(PASSWORD_PROBLEMS[error.code ?? ""] ?? "The password was not changed. Try again.");
  }
  const { error: stillOpen } = await client.auth.signOut({ scope: "others" });
  if (stillOpen) console.error(`[admin] Other devices may still be signed in: ${stillOpen.message}`);
  return { ok: true, data: undefined };
}
