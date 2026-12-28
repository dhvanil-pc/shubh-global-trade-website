import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/shared/brand-icons";
import { whatsappHref } from "@/lib/site/contact";
import type { SiteSettings } from "@/types/site";

/** For the strip at the top, the menu of a phone and the footer. An address that is not filled in is left out. */
export const socialLinks = ({ whatsappNumber, whatsappMessage, instagramUrl, facebookUrl }: SiteSettings) =>
  [
    { icon: WhatsAppIcon, label: "WhatsApp", href: whatsappHref(whatsappNumber, whatsappMessage) },
    { icon: InstagramIcon, label: "Instagram", href: instagramUrl },
    { icon: FacebookIcon, label: "Facebook", href: facebookUrl },
  ].filter((link): link is typeof link & { href: string } => Boolean(link.href));

export const externalProps = { target: "_blank", rel: "noopener noreferrer" };
