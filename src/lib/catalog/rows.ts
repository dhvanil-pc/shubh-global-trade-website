import { z } from "zod";
import type { Category, Product, Service } from "@/types/catalog";

/** Database rows and their translation to the types used by the site. Rows are checked, not trusted. */
const image = z.object({
  src: z.string().min(1),
  alt: z.string().default(""),
  fit: z.enum(["cover", "contain"]).default("cover"),
});

const categoryRow = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  sort_order: z.number(),
});

const sharedRow = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  short_description: z.string(),
  description: z.string(),
  images: z.array(image),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  sort_order: z.number(),
  is_published: z.boolean(),
});

const serviceRow = sharedRow.extend({
  includes: z.array(z.string()),
  suited_for: z.array(z.string()),
});

const productRow = sharedRow.extend({
  category_id: z.string().nullable(),
  service_id: z.string().nullable(),
  capacity_label: z.string().nullable(),
  capacity_min_lph: z.number().nullable(),
  capacity_max_lph: z.number().nullable(),
  features: z.array(z.string()),
  specifications: z.array(z.object({ label: z.string(), value: z.string() })),
  applications: z.array(z.string()),
});

function sharedFromRow(row: z.infer<typeof sharedRow>) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    description: row.description,
    images: row.images,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
  };
}

function sharedToRow(item: Omit<Service, "id" | "includes" | "suitedFor">) {
  return {
    slug: item.slug,
    name: item.name,
    short_description: item.shortDescription,
    description: item.description,
    images: item.images,
    seo_title: item.seoTitle,
    seo_description: item.seoDescription,
    sort_order: item.sortOrder,
    is_published: item.isPublished,
  };
}

export function categoryFromRow(input: unknown): Category {
  const row = categoryRow.parse(input);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
  };
}

export function categoryToRow(item: Omit<Category, "id">) {
  return { slug: item.slug, name: item.name, description: item.description, sort_order: item.sortOrder };
}

export function serviceFromRow(input: unknown): Service {
  const row = serviceRow.parse(input);
  return { ...sharedFromRow(row), includes: row.includes, suitedFor: row.suited_for };
}

export function serviceToRow(item: Omit<Service, "id">) {
  return { ...sharedToRow(item), includes: item.includes, suited_for: item.suitedFor };
}

export function productFromRow(input: unknown): Product {
  const row = productRow.parse(input);
  return {
    ...sharedFromRow(row),
    categoryId: row.category_id,
    serviceId: row.service_id,
    capacityLabel: row.capacity_label,
    capacityMinLph: row.capacity_min_lph,
    capacityMaxLph: row.capacity_max_lph,
    features: row.features,
    specifications: row.specifications,
    applications: row.applications,
  };
}

export function productToRow(item: Omit<Product, "id">) {
  return {
    ...sharedToRow(item),
    category_id: item.categoryId,
    service_id: item.serviceId,
    capacity_label: item.capacityLabel,
    capacity_min_lph: item.capacityMinLph,
    capacity_max_lph: item.capacityMaxLph,
    features: item.features,
    specifications: item.specifications,
    applications: item.applications,
  };
}
