import { ROUTES } from "@/config/routes";

export interface NavItem {
  label: string;
  href: string;
  /** Set in a little under the item above it, in the admin menu. */
  isSub?: boolean;
}

export const MAIN_NAV: NavItem[] = [
  { label: "Home", href: ROUTES.home },
  { label: "Products", href: ROUTES.products },
  { label: "Services", href: ROUTES.services },
  { label: "Our Work", href: ROUTES.projects },
  { label: "Blog", href: ROUTES.blog },
  { label: "About", href: ROUTES.about },
  { label: "Contact", href: ROUTES.contact },
];

export const FOOTER_NAV: NavItem[] = [
  ...MAIN_NAV,
  { label: "FAQs", href: ROUTES.faqs },
  { label: "Ahmedabad", href: ROUTES.ahmedabad },
  { label: "Gandhinagar", href: ROUTES.gandhinagar },
  { label: "Request a quote", href: ROUTES.quote },
];
