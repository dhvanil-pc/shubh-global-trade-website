import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { SiInstagram } from "react-icons/si";
import { Logo } from "@/components/layout/logo";
import { MainNav } from "@/components/layout/main-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { QuoteButton } from "@/components/shared/contact-buttons";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { directionsHref, formatPhone, phoneHref, settings } from "@/config/settings";

export function SiteHeader() {
  return (
    <>
      <ContactStrip />
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="page-width flex h-16 items-center justify-between gap-4 md:h-20">
          <Link href={ROUTES.home} aria-label={`${settings.companyName}, home`} className="min-w-0 shrink">
            <Logo
              className="h-12 max-w-[min(44vw,100%)] object-contain object-left md:h-14 xl:h-16"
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
              <a href={phoneHref()} aria-label={`Call ${formatPhone(settings.phone)}`}>
                <Phone aria-hidden />
              </a>
            </Button>
            <QuoteButton className="mx-3 text-[min(1.0625rem,2.3vw)] max-md:hidden lg:mx-0" />
            <MobileMenu />
          </div>
        </div>
      </header>
    </>
  );
}

/** Location, mobile number and Instagram, and nothing else. Scrolls away; the main bar stays. */
function ContactStrip() {
  const { address, phone, social } = settings;
  const linkClasses = "inline-flex min-h-10 items-center gap-2 font-medium hover:underline";
  return (
    <aside aria-label="Contact details" className="on-navy bg-navy text-base text-white max-md:hidden">
      <div className="page-width flex items-center justify-between gap-8">
        <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className={linkClasses}>
          <MapPin aria-hidden className="size-4.5" />
          Sargasan, {address.city}
        </a>
        <div className="flex items-center gap-8">
          <a href={phoneHref()} className={`${linkClasses} tabular-nums`}>
            <Phone aria-hidden className="size-4.5" />
            {formatPhone(phone)}
          </a>
          {social.instagram && (
            <a href={social.instagram} target="_blank" rel="noopener noreferrer" className={linkClasses}>
              <SiInstagram aria-hidden className="size-4.5" />
              Instagram
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
