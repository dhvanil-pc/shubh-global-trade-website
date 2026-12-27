import { z } from "zod";
import type { Category, Product, ProductModel, Service } from "@/types/catalog";

/** Database rows and their translation to the types used by the site. Rows are checked, not trusted. */
const image = z.object({
  src: z.string().min(1),
  alt: z.string().default(""),
  fit: z.enum(["cover", "contain"]).default("cover"),
  focus: z.enum(["left", "right"]).optional(),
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
  updated_at: z.string().optional(),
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
  capacity_options: z.array(z.object({ size: z.string(), suits: z.string() })).default([]),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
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
    updatedAt: row.updated_at,
  };
}

/** The words in Google have their own page in the panel, so saving an item never touches them. */
type SearchWords = "seoTitle" | "seoDescription";

export const searchWordsToRow = (item: Pick<Service, SearchWords>) => ({
  seo_title: item.seoTitle,
  seo_description: item.seoDescription,
});

function sharedToRow(item: Omit<Service, "id" | "includes" | "suitedFor" | SearchWords>) {
  return {
    slug: item.slug,
    name: item.name,
    short_description: item.shortDescription,
    description: item.description,
    images: item.images,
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

export function serviceToRow(item: Omit<Service, "id" | SearchWords>) {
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
    capacityOptions: row.capacity_options,
    faqs: row.faqs,
  };
}

export function productToRow(item: Omit<Product, "id" | SearchWords>) {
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
    capacity_options: item.capacityOptions,
    faqs: item.faqs,
  };
}

const modelRow = z.object({
  id: z.string(),
  product_id: z.string(),
  name: z.string(),
  short_description: z.string(),
  capacity: z.string().nullable(),
  price: z.string().nullable(),
  images: z.array(image),
  specifications: z.array(z.object({ label: z.string(), value: z.string() })),
  features: z.array(z.string()),
  sort_order: z.number(),
  is_published: z.boolean(),
  updated_at: z.string().optional(),
});

export function modelFromRow(input: unknown): ProductModel {
  const row = modelRow.parse(input);
  return {
    id: row.id,
    productId: row.product_id,
    name: row.name,
    shortDescription: row.short_description,
    capacity: row.capacity,
    price: row.price,
    images: row.images,
    specifications: row.specifications,
    features: row.features,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

export function modelToRow(item: Omit<ProductModel, "id">) {
  return {
    product_id: item.productId,
    name: item.name,
    short_description: item.shortDescription,
    capacity: item.capacity,
    price: item.price,
    images: item.images,
    specifications: item.specifications,
    features: item.features,
    sort_order: item.sortOrder,
    is_published: item.isPublished,
  };
}
