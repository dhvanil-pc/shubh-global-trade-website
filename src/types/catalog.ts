export interface CatalogImage {
  src: string;
  alt: string;
  /** "contain" keeps a cut-out product on white fully visible; "cover" fills the frame. */
  fit: "cover" | "contain";
}

export interface Specification {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

interface CatalogItem {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  /** Paragraphs separated by a blank line. */
  description: string;
  images: CatalogImage[];
  seoTitle: string | null;
  seoDescription: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export interface Product extends CatalogItem {
  categoryId: string | null;
  serviceId: string | null;
  capacityLabel: string | null;
  /** Litres per hour. Both set: the product appears on the capacity scale. */
  capacityMinLph: number | null;
  capacityMaxLph: number | null;
  features: string[];
  specifications: Specification[];
  applications: string[];
}

export interface Service extends CatalogItem {
  includes: string[];
  suitedFor: string[];
}

export interface Catalog {
  categories: Category[];
  products: Product[];
  services: Service[];
}

export type CatalogSource = "database" | "fallback-not-configured" | "fallback-unavailable";

export interface CatalogResult extends Catalog {
  source: CatalogSource;
}
