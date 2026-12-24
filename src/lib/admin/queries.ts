import "server-only";
import { requireAdmin } from "@/lib/auth/require-admin";
import { categoryFromRow, productFromRow, serviceFromRow } from "@/lib/catalog/rows";
import type { Category, Product, Service } from "@/types/catalog";

/** Reads for the admin panel. Unlike the public site these include drafts and never use the saved copy. */
async function listRows<T>(
  table: "products" | "services" | "categories",
  convert: (row: unknown) => T,
): Promise<T[]> {
  const { client } = await requireAdmin();
  const { data, error } = await client.from(table).select("*").order("sort_order").order("name");
  if (error) throw new Error(`Could not load ${table}: ${error.message}`);
  return data.map(convert);
}

async function findRow<T>(
  table: "products" | "services",
  id: string,
  convert: (row: unknown) => T,
): Promise<T | null> {
  const { client } = await requireAdmin();
  const { data, error } = await client.from(table).select("*").eq("id", id).maybeSingle();
  // 22P02: the address did not contain a valid id.
  if (error && error.code !== "22P02") throw new Error(`Could not load the item: ${error.message}`);
  return data ? convert(data) : null;
}

export const listProducts = (): Promise<Product[]> => listRows("products", productFromRow);
export const listServices = (): Promise<Service[]> => listRows("services", serviceFromRow);
export const listCategories = (): Promise<Category[]> => listRows("categories", categoryFromRow);
export const findProduct = (id: string): Promise<Product | null> => findRow("products", id, productFromRow);
export const findService = (id: string): Promise<Service | null> => findRow("services", id, serviceFromRow);
