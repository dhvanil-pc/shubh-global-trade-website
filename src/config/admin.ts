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
  faqs: `${PANEL}/faqs`,
  settings: `${PANEL}/settings`,
  seo: `${PANEL}/seo`,
  profile: `${PANEL}/profile`,
} as const;

/** The name of the admin panel, beside the logo and in the browser tab. */
export const ADMIN_NAME = "SGT Admin";

/** In the order the owner asked for. */
export const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: ADMIN_ROUTES.home },
  { label: "Products", href: ADMIN_ROUTES.products },
  { label: "Product Range", href: ADMIN_ROUTES.models, isSub: true },
  { label: "Categories", href: ADMIN_ROUTES.categories },
  { label: "Services", href: ADMIN_ROUTES.services },
  { label: "Enquiries", href: ADMIN_ROUTES.enquiries },
  { label: "Projects", href: ADMIN_ROUTES.projects },
  { label: "Clients", href: ADMIN_ROUTES.clients },
  { label: "FAQs", href: ADMIN_ROUTES.faqs },
  { label: "Website Settings", href: ADMIN_ROUTES.settings },
  { label: "SEO Settings", href: ADMIN_ROUTES.seo },
  { label: "Admin Profile", href: ADMIN_ROUTES.profile },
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
