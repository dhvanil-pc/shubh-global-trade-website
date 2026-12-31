import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getSupabaseSettings, type SupabaseSettings } from "@/config/server-settings";

/** Everything visitors see carries this tag. Saving in the admin panel expires it, so changes show at once. */
export const CONTENT_TAG = "content";
/** Only covers edits made directly in Supabase. */
const REVALIDATE_SECONDS = 300;
const TIMEOUT_MS = 5000;
/** After a failure, wait before asking Supabase again so every visitor does not sit through the timeout. */
const RETRY_AFTER_MS = 15_000;

let loggedNotConfigured = false;

/** One number for the whole server, also where Next.js loads this file a second time. */
const changes = ((globalThis as { contentChanges?: { count: number } }).contentChanges ??= { count: 0 });

/** Called after every change from the panel, see createSessionClient(). */
export function noteChange(): void {
  changes.count += 1;
}

export type ContentSource = "database" | "fallback-not-configured" | "fallback-unavailable";

/** A client with the rights of a visitor: published content only. */
export function createVisitorClient(connection: SupabaseSettings) {
  return createClient(connection.url, connection.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    // Visitors should get the saved copy quickly, not wait through repeated attempts.
    db: { retry: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) }),
    },
  });
}

/** One badly formed row must not take down the whole page: skip it and say so in the log. */
export function convertRows<T>(rows: unknown[] | null, convert: (row: unknown) => T): T[] {
  return (rows ?? []).flatMap((row) => {
    try {
      return [convert(row)];
    } catch (error) {
      console.error("[content] Skipped a row that could not be read.", error);
      return [];
    }
  });
}

interface ReaderOptions<T> {
  name: string;
  /** Throws if any part fails, so a partial answer is never shown or cached. */
  read: (client: SupabaseClient) => Promise<T>;
  /** The saved copy that ships with the site. */
  saved: () => T;
  /**
   * For content that changes without anybody saving something. An older copy is not shown, except when Supabase
   * does not answer. Without it a copy is renewed every five minutes, and one visitor still sees the old one.
   */
  freshSeconds?: number;
}

/** What was read, and when. */
interface Kept<T> {
  found: T;
  readAt: number;
}

/**
 * Database first. The saved copy is used only when Supabase is not set up or cannot be reached.
 * An empty or shorter answer from Supabase is a real answer and is shown as it is.
 */
export function createCachedReader<T extends object>({ name, read, saved, freshSeconds }: ReaderOptions<T>) {
  /** Its own pause: while one reader cannot be served, the other keeps its good copy. */
  let retryAt = 0;
  /** The same pause for renewing a copy that is still there. */
  let renewAt = 0;
  let underway: { since: number; answer: Promise<Kept<T>> } | null = null;

  /**
   * Visitors who arrive while the copy is renewed wait for the same answer, so a crowd costs one read. A read that
   * began before a change is done again: Next.js would keep what stood there before as if it were new.
   */
  function readOnce(connection: SupabaseSettings): Promise<Kept<T>> {
    const since = changes.count;
    if (underway?.since === since) return underway.answer;
    const answer = read(createVisitorClient(connection))
      .then((found) => (since === changes.count ? { found, readAt: Date.now() } : readOnce(connection)))
      .finally(() => {
        if (underway?.answer === answer) underway = null;
      });
    underway = { since, answer };
    return answer;
  }

  /** Errors are not cached, so a failed read can never replace the last good answer. */
  const readCached = (connection: SupabaseSettings) =>
    unstable_cache(() => readOnce(connection), [name, "with-time", connection.url], {
      tags: [CONTENT_TAG],
      revalidate: freshSeconds ?? REVALIDATE_SECONDS,
    })();

  /** Next.js gives out an old copy once more while it fetches the new one. This waits for the new one instead. */
  async function readFresh(connection: SupabaseSettings): Promise<T> {
    const kept = await readCached(connection);
    const isOld = freshSeconds !== undefined && Date.now() - kept.readAt > freshSeconds * 1000;
    if (!isOld || Date.now() < renewAt) return kept.found;
    try {
      return (await readOnce(connection)).found;
    } catch {
      renewAt = Date.now() + RETRY_AFTER_MS;
      return kept.found;
    }
  }

  return cache(async (): Promise<T & { source: ContentSource }> => {
    const connection = getSupabaseSettings();
    if (!connection) {
      if (!loggedNotConfigured) {
        console.warn("[content] Supabase is not configured. Showing the saved copy of the content.");
        loggedNotConfigured = true;
      }
      return { ...saved(), source: "fallback-not-configured" };
    }
    if (Date.now() >= retryAt) {
      try {
        return { ...(await readFresh(connection)), source: "database" };
      } catch (error) {
        retryAt = Date.now() + RETRY_AFTER_MS;
        const reason = error instanceof Error ? error.message : String(error);
        console.error(`[content] Supabase could not be read (${name}). Showing the saved copy. ${reason}`);
      }
    }
    return { ...saved(), source: "fallback-unavailable" };
  });
}
