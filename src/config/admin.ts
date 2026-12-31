import { FOOTER_NAV, type NavItem } from "@/config/navigation";
import { ROUTES } from "@/config/routes";

/**
 * Addresses and menu of the admin panel. Kept apart from routes.ts and navigation.ts, because those reach the
 * browser of every visitor. Import this file only from the panel and from server code. A test checks that the
 * address is in nothing a visitor receives. A private address is no protection: requireAdmin() is.
 */
const PANEL = "/sgtadmin";

export const ADMIN_ROUTES = {
  home: PANEL,
  login: `${PANEL}/login`,
  products: `${PANEL}/products`,
  models: `${PANEL}/models`,
  services: `${PANEL}/services`,
  categories: `${PANEL}/categories`,
  enquiries: `${PANEL}/enquiries`,
  projects: `${PANEL}/projects`,
  clients: `${PANEL}/clients`,
  blog: `${PANEL}/blog`,
  blogCategories: `${PANEL}/blog/categories`,
  /** A post as visitors will see it, also a draft. Followed by its id. */
  blogPreview: `${PANEL}/preview`,
  faqs: `${PANEL}/faqs`,
  settings: `${PANEL}/settings`,
  seo: `${PANEL}/seo`,
  profile: `${PANEL}/profile`,
  /** Not a page: photos are sent here. */
  uploads: `${PANEL}/uploads`,
  /** Not a page: the list of enquiries as a file. */
  enquiriesFile: `${PANEL}/enquiries/export`,
} as const;

/** The name of the admin panel, beside the logo and in the browser tab. */
export const ADMIN_NAME = "SGT Admin";

/** Remembers in this browser that the menu was made small. */
export const MENU_COOKIE = "menu-size";

/** The headings of the menu. Admin Profile is not under one: it is the block with the name, at the bottom. */
export type MenuGroup = "Overview" | "Catalogue" | "Content" | "Settings";
export interface AdminNavItem extends NavItem {
  group: MenuGroup;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Dashboard", href: ADMIN_ROUTES.home, group: "Overview" },
  { label: "Enquiries", href: ADMIN_ROUTES.enquiries, group: "Overview" },
  { label: "Products", href: ADMIN_ROUTES.products, group: "Catalogue" },
  { label: "Product Range", href: ADMIN_ROUTES.models, isSub: true, group: "Catalogue" },
  { label: "Categories", href: ADMIN_ROUTES.categories, group: "Catalogue" },
  { label: "Services", href: ADMIN_ROUTES.services, group: "Catalogue" },
  { label: "Blog", href: ADMIN_ROUTES.blog, group: "Content" },
  { label: "Our Work", href: ADMIN_ROUTES.projects, group: "Content" },
  { label: "Clients", href: ADMIN_ROUTES.clients, group: "Content" },
  { label: "FAQs", href: ADMIN_ROUTES.faqs, group: "Content" },
  { label: "Website Settings", href: ADMIN_ROUTES.settings, group: "Settings" },
  { label: "SEO Settings", href: ADMIN_ROUTES.seo, group: "Settings" },
];

/** These always stay in the menu: the first page, and the page where the others are shown and hidden. */
const FIXED_MENUS: string[] = [ADMIN_ROUTES.home, ADMIN_ROUTES.settings];
export const OPTIONAL_MENUS = ADMIN_NAV.filter(({ href }) => !FIXED_MENUS.includes(href));

/** The name of a fixed page of the website, for the admin panel. */
export const pageName = (path: string) =>
  [...FOOTER_NAV, { label: "Privacy policy", href: ROUTES.privacy }].find((item) => item.href === path)
    ?.label ?? path;

/** The database keeps menus as "/admin/faqs", so the real address is not in a table that visitors may read. */
const SAVED_PREFIX = "/admin/";
export const menuFromRow = (saved: string) =>
  saved.startsWith(SAVED_PREFIX) ? `${PANEL}/${saved.slice(SAVED_PREFIX.length)}` : saved;
export const menuToRow = (href: string) => href.replace(`${PANEL}/`, SAVED_PREFIX);
