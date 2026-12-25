import { ROUTES } from "@/config/routes";

export interface NavItem {
  label: string;
  href: string;
}

export const MAIN_NAV: NavItem[] = [
  { label: "Products", href: ROUTES.products },
  { label: "Services", href: ROUTES.services },
  { label: "Projects", href: ROUTES.projects },
  { label: "About", href: ROUTES.about },
  { label: "Contact", href: ROUTES.contact },
];

export const FOOTER_NAV: NavItem[] = [
  { label: "Home", href: ROUTES.home },
  ...MAIN_NAV,
  { label: "Request a quote", href: ROUTES.quote },
];

/** The name of the admin panel, beside the logo and in the browser tab. */
export const ADMIN_NAME = "SGT Admin";

/** In the order the owner asked for. */
export const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: ROUTES.admin },
  { label: "Products", href: ROUTES.adminProducts },
  { label: "Categories", href: ROUTES.adminCategories },
  { label: "Services", href: ROUTES.adminServices },
  { label: "Enquiries", href: ROUTES.adminEnquiries },
  { label: "Projects", href: ROUTES.adminProjects },
  { label: "Clients", href: ROUTES.adminClients },
  { label: "FAQs", href: ROUTES.adminFaqs },
  { label: "Website Settings", href: ROUTES.adminSettings },
  { label: "SEO Settings", href: ROUTES.adminSeo },
  { label: "Admin Profile", href: ROUTES.adminProfile },
];

/** These always stay in the menu: the first page, and the page where the others are shown and hidden. */
const FIXED_MENUS: string[] = [ROUTES.admin, ROUTES.adminSettings];
export const OPTIONAL_MENUS = ADMIN_NAV.filter(({ href }) => !FIXED_MENUS.includes(href));

/** The name of a fixed page of the website, for the admin panel. */
export const pageName = (path: string) =>
  [...FOOTER_NAV, { label: "Privacy policy", href: ROUTES.privacy }].find((item) => item.href === path)
    ?.label ?? path;
