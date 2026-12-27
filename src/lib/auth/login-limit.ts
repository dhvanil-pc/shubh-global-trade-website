import "server-only";
import { headers } from "next/headers";
import { createRateLimiter } from "@/lib/inquiry/rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
/** One person guessing one password. */
const byPersonAndEmail = createRateLimiter({ limit: 5, windowMs: FIFTEEN_MINUTES });
/** One person trying many email addresses. */
const byPerson = createRateLimiter({ limit: 10, windowMs: FIFTEEN_MINUTES });
/** Many people, or one who hides behind many addresses. High, so that a stranger cannot easily lock the owner out. */
const byEmail = createRateLimiter({ limit: 30, windowMs: FIFTEEN_MINUTES });

/**
 * Counts a try before the password is checked, so tries sent at the same moment all count.
 * "succeeded" forgets them: only wrong passwords add up. Supabase has its own limit behind this one.
 */
export async function countLogin(email: string) {
  const person = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const login = email.trim().toLowerCase();
  const pair = `${person} ${login}`;
  const isAllowed = byPersonAndEmail(pair) && byPerson(person) && byEmail(login);
  return {
    isAllowed,
    succeeded() {
      byPersonAndEmail.forget(pair);
      byPerson.forget(person);
      byEmail.forget(login);
    },
  };
}

/** For the current password on the profile page, so an open screen cannot be used to guess it. */
export const passwordChecks = createRateLimiter({ limit: 5, windowMs: FIFTEEN_MINUTES });
