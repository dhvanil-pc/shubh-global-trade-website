import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { MainNav } from "@/components/layout/main-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { CallButton } from "@/components/shared/call-buttons";
import { QuoteButton } from "@/components/shared/contact-buttons";
import { externalProps, socialLinks } from "@/components/shared/social-links";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { getSettings } from "@/lib/site";
import { formatPhone, phoneHref, servingShort, servingText } from "@/lib/site/contact";
import type { SiteSettings } from "@/types/site";

export async function SiteHeader() {
  const settings = await getSettings();
  return (
    <>
      <ContactStrip settings={settings} />
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="page-width flex h-16 items-center justify-between gap-4 md:h-20 low:h-14!">
          <Link
            prefetch
            href={ROUTES.home}
            aria-label={`${settings.companyName}, home`}
            className="min-w-0 shrink"
          >
            <Logo
              settings={settings}
              className="h-12 max-w-[min(44vw,100%)] object-contain object-left md:h-14 xl:h-16 low:h-11!"
              priority
            />
          </Link>
          <MainNav />
          {/* Moved out by the empty edge of the menu button, so its lines meet the page edge. */}
          <div className="flex shrink-0 items-center max-md:mr-[max(-0.9375rem,-5vw)] max-md:gap-1 md:max-lg:mr-[max(-0.75rem,-5vw)]">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="max-md:size-12 lg:hidden [&_svg]:size-6 max-md:[&_svg]:size-6.5 [&_svg.lucide]:stroke-2"
            >
              <a href={phoneHref(settings.phone)} aria-label={`Call ${formatPhone(settings.phone)}`}>
                <Phone aria-hidden />
              </a>
            </Button>
            <QuoteButton className="mx-3 text-[min(1.0625rem,2.3vw)] max-md:hidden lg:mx-0" />
            <MobileMenu
              callButton={<CallButton size="lg" variant="outline-inverse" className="w-full" />}
              contact={<MenuContact settings={settings} />}
            />
          </div>
        </div>
      </header>
    </>
  );
}

/**
 * Where we work, phone, email and social media in one low line. Scrolls away; the main bar stays.
 * All widths inside are in "em" of a text size with a limit, so the line never breaks, also with doubled text.
 * A phone shows where we work and two small icons, Instagram and Facebook, and nothing else (the owner asked for
 * exactly this on 31 December 2026). Call and WhatsApp stand at the foot of the screen, the email address in the menu.
 */
function ContactStrip({ settings }: { settings: SiteSettings }) {
  const { phone, email, areasServed } = settings;
  const phoneIcons = socialLinks(settings).filter(({ label }) => label !== "WhatsApp");
  return (
    <aside
      aria-label="Contact details"
      className="on-navy relative z-41 bg-navy text-[min(0.875rem,4.5vw)] font-medium text-white md:text-[min(0.875rem,1.85vw)]"
    >
      <div className="page-width flex h-10 items-center justify-between gap-[1em] lg:gap-[1.5em] whitespace-nowrap">
        {areasServed.length > 0 && (
          <p className="flex min-w-0 items-center gap-[0.55em]">
            <MapPin aria-hidden className={STRIP_ICON} />
            <span className="truncate lg:hidden">{servingShort(areasServed)}</span>
            <span className="truncate max-lg:hidden">{servingText(areasServed)}</span>
          </p>
        )}
        <ul className="-mr-[min(0.75rem,3.75vw)] ml-auto flex shrink-0 md:hidden">
          {phoneIcons.map(({ icon: Icon, label, href }) => (
            <li key={label}>
              <a
                href={href}
                {...externalProps}
                aria-label={label}
                className="grid size-[min(2.75rem,14vw)] place-items-center active:text-sky"
              >
                <Icon aria-hidden className="size-[min(1.125rem,5.75vw)]" />
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex shrink-0 items-center max-md:hidden">
          <a href={phoneHref(phone)} className={`${STRIP_LINK} tabular-nums`}>
            <Phone aria-hidden className={STRIP_ICON} />
            <span className="sr-only">Call </span>
            {formatPhone(phone)}
          </a>
          <StripLine />
          <a href={`mailto:${email}`} className={STRIP_LINK}>
            <Mail aria-hidden className={STRIP_ICON} />
            {email}
          </a>
          <StripLine />
          <ul className="-mr-[0.975em] flex items-center lg:-mr-[0.65em]">
            {socialLinks(settings).map(({ icon: Icon, label, href }) => (
              <li key={label} className="group/item">
                <a
                  href={href}
                  {...externalProps}
                  aria-label={label}
                  className={`${STRIP_LINK} group relative w-[3.15em] justify-center lg:w-[2.6em]`}
                >
                  <Icon aria-hidden className={STRIP_ICON} />
                  {/* The name of the icon, for the pointer and the keyboard. A screen reader has the label. The last
                      one ends with its icon, so it never makes the page wider than the screen. */}
                  <span
                    aria-hidden
                    className="pointer-events-none invisible absolute top-full left-1/2 -translate-x-1/2 rounded-control bg-deep px-2.5 py-1 text-white opacity-0 group-last/item:right-0 group-last/item:left-auto group-last/item:translate-x-0 transition-[opacity,visibility] duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
                  >
                    {label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

const STRIP_ICON = "size-[1.2em] shrink-0";
/** On a tablet 44px high in a line of 40px: easy to press without a higher header. */
const STRIP_LINK =
  "flex h-10 items-center gap-[0.55em] transition-colors duration-150 hover:text-sky max-lg:h-11";

const StripLine = () => <span aria-hidden className="mx-[0.5em] h-4 lg:mx-[1.1em] w-px bg-sky/30" />;

/** What the strip leaves out on a phone. */
function MenuContact({ settings }: { settings: SiteSettings }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:hidden">
      <a
        href={`mailto:${settings.email}`}
        className="inline-flex min-h-11 max-w-full items-center gap-2.5 active:text-sky"
      >
        <Mail aria-hidden className="size-4.5 shrink-0" />
        <span className="min-w-0 wrap-anywhere">{settings.email}</span>
      </a>
      <ul className="flex">
        {socialLinks(settings).map(({ icon: Icon, label, href }) => (
          <li key={label}>
            <a
              href={href}
              {...externalProps}
              aria-label={label}
              className="grid size-11 place-items-center active:text-sky"
            >
              <Icon aria-hidden className="size-5" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
