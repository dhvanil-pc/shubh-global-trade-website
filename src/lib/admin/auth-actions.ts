"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";
import { getSupabaseSettings } from "@/config/server-settings";
import { failure, type ActionResult } from "@/lib/admin/result";
import { INVALID } from "@/lib/admin/save-item";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createVisitorClient } from "@/lib/supabase/cached-reader";
import { createSessionClient } from "@/lib/supabase/server";
import { loginSchema } from "@/schemas/catalog";
import { passwordSchema, profileSchema } from "@/schemas/site";

export async function signIn(input: unknown) {
  const connection = getSupabaseSettings();
  if (!connection) return failure("The admin panel is not set up yet.");
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return failure("Enter your email address and password.");

  const client = await createSessionClient(connection);
  const { error } = await client.auth.signInWithPassword(parsed.data);
  if (error) {
    const isConnectionProblem = error.name === "AuthRetryableFetchError";
    return failure(
      isConnectionProblem
        ? "The login service cannot be reached. Try again in a few minutes."
        : "The email address or password is not correct.",
    );
  }
  redirect(ROUTES.admin);
}

export async function signOut() {
  const connection = getSupabaseSettings();
  if (connection) await (await createSessionClient(connection)).auth.signOut({ scope: "local" });
  redirect(ROUTES.adminLogin);
}

/** The name is part of the login, so the login is renewed to carry the new one. */
export async function saveDisplayName(input: unknown): Promise<ActionResult> {
  const { client } = await requireAdmin();
  const { data } = profileSchema.safeParse(input);
  if (!data) return failure(INVALID);
  const { error } = await client.auth.updateUser({ data: { display_name: data.displayName } });
  if (error) {
    console.error(`[admin] The name was not saved: ${error.message}`);
    return failure("Your name was not saved. Try again.");
  }
  await client.auth.refreshSession();
  revalidatePath(ROUTES.admin, "layout");
  return { ok: true, data: undefined };
}

const PASSWORD_PROBLEMS: Record<string, string> = {
  same_password: "The new password is the same as the old one. Choose another one.",
  weak_password: "This password is easy to guess. Choose a longer one.",
  over_request_rate_limit: "Too many tries. Wait a few minutes, then try again.",
};

/** Asks for the current password first, so an open screen alone is not enough to take over the login. */
export async function changePassword(input: unknown): Promise<ActionResult> {
  const { client, connection, email } = await requireAdmin();
  const { data } = passwordSchema.safeParse(input);
  if (!data) return failure(INVALID);

  const checker = createVisitorClient(connection);
  const { error: wrong } = await checker.auth.signInWithPassword({ email, password: data.current });
  if (wrong) return failure(PASSWORD_PROBLEMS[wrong.code ?? ""] ?? "The current password is not correct.");
  await checker.auth.signOut({ scope: "local" });

  const { error } = await client.auth.updateUser({ password: data.next });
  if (error) {
    console.error(`[admin] The password was not changed: ${error.code ?? ""} ${error.message}`);
    return failure(PASSWORD_PROBLEMS[error.code ?? ""] ?? "The password was not changed. Try again.");
  }
  await client.auth.signOut({ scope: "others" });
  return { ok: true, data: undefined };
}
