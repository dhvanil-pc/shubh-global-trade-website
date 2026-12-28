import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/shared/brand-icons";
import { Logo } from "@/components/layout/logo";
import { FOOTER_NAV } from "@/config/navigation";
import { ROUTES } from "@/config/routes";
import { pageContent } from "@/content/pages";
import { getSettings } from "@/lib/site";
import {
  directionsHref,
  formatPhone,
  fullAddress,
  openingRows,
  phoneHref,
  whatsappHref,
} from "@/lib/site/contact";
import type { SiteSettings } from "@/types/site";

const contactLinks = ({ phone, phoneSecondary, email }: SiteSettings) => [
  { icon: Phone, label: formatPhone(phone), href: phoneHref(phone) },
  ...(phoneSecondary
    ? [{ icon: Phone, label: formatPhone(phoneSecondary), href: phoneHref(phoneSecondary) }]
    : []),
  { icon: Mail, label: email, href: `mailto:${email}` },
];

const socialLinks = ({ whatsappNumber, whatsappMessage, instagramUrl, facebookUrl }: SiteSettings) =>
  [
    { icon: WhatsAppIcon, label: "WhatsApp", href: whatsappHref(whatsappNumber, whatsappMessage) },
    { icon: InstagramIcon, label: "Instagram", href: instagramUrl },
    { icon: FacebookIcon, label: "Facebook", href: facebookUrl },
  ].filter((link): link is typeof link & { href: string } => Boolean(link.href));

const externalProps = { target: "_blank", rel: "noopener noreferrer" };
const linkClasses = "inline-flex min-h-11 items-center gap-3 lg:min-h-9.5";
const headingClasses = "text-lg max-md:text-[1.0625rem]";
const iconClasses = "size-[1.125rem] shrink-0 text-cyan";

/** Contact details are white because visitors look for them; page links are quieter. */
export async function SiteFooter() {
  const settings = await getSettings();
  return (
    <footer className="contact-space on-navy bg-deep text-sky">
      <div className="page-width grid gap-x-8 gap-y-5 pt-9 pb-5 md:gap-y-10 md:pt-14 md:pb-12 md:max-lg:gap-x-6 md:grid-cols-[0.55fr_1.11fr_1.44fr] lg:grid-cols-[1.04fr_0.55fr_1.1fr_1.41fr] xl:grid-cols-[1.05fr_0.55fr_1fr_1.5fr] lg:gap-x-7 xl:gap-x-14 xl:pt-18 xl:pb-14">
        <div className="max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:items-center max-md:gap-3 md:max-lg:col-span-3 md:max-lg:flex md:max-lg:flex-wrap md:max-lg:items-center md:max-lg:justify-between md:max-lg:gap-x-8 md:max-lg:gap-y-5">
          <div className="max-md:contents">
            <Logo
              alt={settings.companyName}
              isOnDark
              className="max-md:h-auto max-md:w-[min(9.375rem,39vw)] md:h-16"
            />
            <p className="mt-5 max-w-[34ch] max-md:order-last max-md:col-span-full max-md:mt-0 max-md:max-w-none max-md:leading-normal">
              {pageContent.footer}
            </p>
          </div>
          <ul className="flex gap-3 max-md:gap-[min(0.5rem,2vw)] lg:mt-6">
            {socialLinks(settings).map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  {...externalProps}
                  aria-label={label}
                  className="grid size-[min(2.75rem,13.8vw)] place-items-center rounded-control border border-navy-line text-white transition-colors duration-150 hover:border-white hover:bg-white hover:text-navy"
                >
                  <Icon aria-hidden className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer" className="max-md:order-last">
          <h2 className={headingClasses}>Pages</h2>
          <ul className="mt-2.5 max-md:mt-1 max-md:grid max-md:grid-cols-[repeat(auto-fit,minmax(max(5.5rem,30%),auto))] max-md:justify-between">
            {FOOTER_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  prefetch
                  href={item.href}
                  className={`${linkClasses} min-w-11 whitespace-nowrap hover:text-white`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className={headingClasses}>Contact</h2>
          <ul className="mt-2.5 text-white max-md:mt-1">
            {contactLinks(settings).map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  className={`${linkClasses} max-w-full tabular-nums hover:text-sky max-md:gap-2`}
                >
                  <Icon aria-hidden className={iconClasses} />
                  <span className="min-w-0 wrap-anywhere">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={headingClasses}>Visit our shop</h2>
          <address className="mt-3.5 max-w-[36ch] text-white not-italic max-md:mt-1 max-md:max-w-none max-md:leading-normal">
            {fullAddress(settings)}
          </address>
          <a
            href={directionsHref(settings)}
            {...externalProps}
            className={`${linkClasses} mt-1.5 font-semibold text-white hover:text-sky max-md:mt-0`}
          >
            <MapPin aria-hidden className={iconClasses} />
            Get directions
          </a>
          {/* Two aligned columns; the time drops below the day only when the text is very large. */}
          <dl className="mt-3 space-y-1 max-md:mt-0.5 max-md:text-[0.9375rem]">
            {openingRows(settings.hours).map((entry) => (
              <div key={entry.label} className="flex flex-wrap gap-x-2.5">
                <dt className="min-w-[8.9em]">{entry.label}</dt>
                <dd className="text-white tabular-nums">{entry.display}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="border-t border-navy-line">
        <div className="page-width flex flex-wrap items-center justify-between gap-x-8 py-3 text-[0.9375rem] max-md:gap-x-3 max-md:py-1 max-md:text-sm">
          <p className="py-2">
            © {new Date().getFullYear()} {settings.companyName}
          </p>
          <Link prefetch href={ROUTES.privacy} className={`${linkClasses} hover:text-white`}>
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
