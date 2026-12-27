import { ROUTES } from "@/config/routes";

export interface NavItem {
  label: string;
  href: string;
  /** Set in a little under the item above it, in the admin menu. */
  isSub?: boolean;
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
  { label: "FAQs", href: ROUTES.faqs },
  { label: "Request a quote", href: ROUTES.quote },
];
