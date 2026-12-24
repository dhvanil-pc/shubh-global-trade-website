import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseSettings } from "@/config/server-settings";
import { categoryFromRow, productFromRow, serviceFromRow } from "@/lib/catalog/rows";
import type { Catalog } from "@/types/catalog";

const TIMEOUT_MS = 5000;

/** One badly formed row must not take down the whole catalogue: skip it and say so in the log. */
function convertRows<T>(rows: unknown[] | null, convert: (row: unknown) => T): T[] {
  return (rows ?? []).flatMap((row) => {
    try {
      return [convert(row)];
    } catch (error) {
      console.error("[catalog] Skipped a row that could not be read.", error);
      return [];
    }
  });
}

/** Reads everything the public may see. Throws if any part fails, so a partial answer is never shown. */
export async function readPublishedCatalog(connection: SupabaseSettings): Promise<Catalog> {
  const client = createClient(connection.url, connection.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    // Visitors should get the saved copy quickly, not wait through repeated attempts.
    db: { retry: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) }),
    },
  });

  const [categories, products, services] = await Promise.all([
    client.from("categories").select("*").order("sort_order").order("name"),
    client.from("products").select("*").eq("is_published", true).order("sort_order").order("name"),
    client.from("services").select("*").eq("is_published", true).order("sort_order").order("name"),
  ]);

  const error = categories.error ?? products.error ?? services.error;
  if (error) throw new Error(`Supabase catalog read failed: ${error.message}`);

  return {
    categories: convertRows(categories.data, categoryFromRow),
    products: convertRows(products.data, productFromRow),
    services: convertRows(services.data, serviceFromRow),
  };
}
