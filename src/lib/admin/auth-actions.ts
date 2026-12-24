"use server";

import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";
import { getSupabaseSettings } from "@/config/server-settings";
import { failure } from "@/lib/admin/result";
import { createSessionClient } from "@/lib/supabase/server";
import { loginSchema } from "@/schemas/catalog";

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
  redirect(ROUTES.adminProducts);
}

export async function signOut() {
  const connection = getSupabaseSettings();
  if (connection) await (await createSessionClient(connection)).auth.signOut({ scope: "local" });
  redirect(ROUTES.adminLogin);
}
