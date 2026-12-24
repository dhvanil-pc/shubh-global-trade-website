import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getSupabaseSettings, type SupabaseSettings } from "@/config/server-settings";
import { getSavedCatalog } from "@/lib/catalog/fallback";
import { readPublishedCatalog } from "@/lib/catalog/source";
import type { CatalogResult, Product, Service } from "@/types/catalog";

export const CATALOG_TAG = "catalog";
/** Admin changes show at once (the tag is expired on save). This only covers edits made directly in Supabase. */
const REVALIDATE_SECONDS = 300;
/** After a failure, wait before asking Supabase again so every visitor does not sit through the timeout. */
const RETRY_AFTER_MS = 15_000;

let retryAt = 0;
let loggedNotConfigured = false;

/** Errors are not cached, so a failed read can never replace the last good answer. */
const readCached = (connection: SupabaseSettings) =>
  unstable_cache(() => readPublishedCatalog(connection), ["published-catalog", connection.url], {
    tags: [CATALOG_TAG],
    revalidate: REVALIDATE_SECONDS,
  })();

/**
 * Database first. The saved copy is used only when Supabase is not set up or cannot be reached.
 * An empty or shorter answer from Supabase is a real answer and is shown as it is.
 */
export const getCatalog = cache(async (): Promise<CatalogResult> => {
  const connection = getSupabaseSettings();
  if (!connection) {
    if (!loggedNotConfigured) {
      console.warn("[catalog] Supabase is not configured. Showing the saved product and service data.");
      loggedNotConfigured = true;
    }
    return { ...getSavedCatalog(), source: "fallback-not-configured" };
  }

  if (Date.now() >= retryAt) {
    try {
      return { ...(await readCached(connection)), source: "database" };
    } catch (error) {
      retryAt = Date.now() + RETRY_AFTER_MS;
      const reason = error instanceof Error ? error.message : String(error);
      console.error(`[catalog] Supabase could not be read. Showing the saved data. ${reason}`);
    }
  }
  return { ...getSavedCatalog(), source: "fallback-unavailable" };
});

/** Thrown when an item is missing from the saved copy during an outage: it may exist in the database. */
export class CatalogUnavailableError extends Error {
  constructor() {
    super("The catalogue is temporarily unavailable.");
    this.name = "CatalogUnavailableError";
  }
}

function findOrExplain<T extends { slug: string }>(
  items: T[],
  slug: string,
  result: CatalogResult,
): T | null {
  const item = items.find((entry) => entry.slug === slug);
  if (item) return item;
  if (result.source === "fallback-unavailable") throw new CatalogUnavailableError();
  return null;
}

/** Returns null for an unknown or unpublished product. */
export async function getProduct(slug: string): Promise<Product | null> {
  const catalog = await getCatalog();
  return findOrExplain(catalog.products, slug, catalog);
}

/** Returns null for an unknown or unpublished service. */
export async function getService(slug: string): Promise<Service | null> {
  const catalog = await getCatalog();
  return findOrExplain(catalog.services, slug, catalog);
}
