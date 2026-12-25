import { SITE_URL } from "@/config/site";

export const ROUTES = {
  home: "/",
  products: "/products",
  services: "/services",
  projects: "/projects",
  about: "/about",
  contact: "/contact",
  quote: "/request-a-quote",
  privacy: "/privacy",
  admin: "/admin",
  adminLogin: "/admin/login",
  adminProducts: "/admin/products",
  adminServices: "/admin/services",
  adminCategories: "/admin/categories",
  adminEnquiries: "/admin/enquiries",
  adminProjects: "/admin/projects",
  adminClients: "/admin/clients",
  adminFaqs: "/admin/faqs",
  adminSettings: "/admin/settings",
  adminSeo: "/admin/seo",
  adminProfile: "/admin/profile",
} as const;

export const productPath = (slug: string) => `${ROUTES.products}/${slug}`;
export const servicePath = (slug: string) => `${ROUTES.services}/${slug}`;

/** Opens the quote form with a product or service, and a capacity, already filled in. */
export function quotePath({ item, capacity }: { item?: string; capacity?: number } = {}): string {
  const query = new URLSearchParams();
  if (item) query.set("item", item);
  if (capacity) query.set("capacity", String(capacity));
  return query.size > 0 ? `${ROUTES.quote}?${query}` : ROUTES.quote;
}

export const absoluteUrl = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

/** Product addresses on the old website and where they live now. */
export const LEGACY_PRODUCT_SLUGS: Record<string, string> = {
  "commercial-ro": "commercial-ro",
  "industrial-ro": "industrial-ro",
  "water-softener": "water-softener",
  "residential-ro": "residential-ro",
  "domestic-ro": "residential-ro",
};
