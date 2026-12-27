export interface CatalogImage {
  src: string;
  alt: string;
  /** "contain" keeps a cut-out product on white fully visible; "cover" fills the frame. */
  fit: "cover" | "contain";
  /** The side that stays in view where a frame is narrower than the photo. Without it, the middle. */
  focus?: "left" | "right";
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
  /** When it was last saved, for the sitemap. Not known in the saved copy. */
  updatedAt?: string;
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
  /** Optional rows of the size guide: a size, and who it suits. */
  capacityOptions: { size: string; suits: string }[];
  faqs: { question: string; answer: string }[];
}

export interface Service extends CatalogItem {
  includes: string[];
  suitedFor: string[];
}

/** One model of a product that can be chosen and asked about. */
export interface ProductModel {
  id: string;
  productId: string;
  name: string;
  shortDescription: string;
  capacity: string | null;
  /** Free text, such as "₹45,000". Empty: no price is shown. */
  price: string | null;
  images: CatalogImage[];
  specifications: Specification[];
  features: string[];
  sortOrder: number;
  isPublished: boolean;
  updatedAt?: string;
}

export interface Catalog {
  models: ProductModel[];
  categories: Category[];
  products: Product[];
  services: Service[];
}
