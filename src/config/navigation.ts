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

export const ADMIN_NAV: NavItem[] = [
  { label: "Products", href: ROUTES.adminProducts },
  { label: "Services", href: ROUTES.adminServices },
  { label: "Categories", href: ROUTES.adminCategories },
];
