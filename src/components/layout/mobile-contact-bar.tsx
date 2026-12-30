import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { getSettings } from "@/lib/site";
import { formatPhone, phoneHref, whatsappHref } from "@/lib/site/contact";
import { cn } from "@/lib/utils";

/** White line and shadow, so a button stands out on white and on navy alike. */
const buttonClasses =
  "pointer-events-auto grid size-13 place-items-center rounded-full border-2 border-white text-white shadow-raised motion-safe:transition-transform active:scale-95 low:size-11";

/**
 * Call at the left and WhatsApp at the right, always in thumb reach on phones: two round buttons with nothing
 * between them, so the page stays free (the owner asked for this on 30 December 2026).
 * Hidden while typing, while the menu is open (it has its own Call button), while a form is on the screen
 * (`data-clear-contact-bar`), and on pages marked with `data-hide-contact-bar` (see globals.css).
 */
export async function MobileContactBar() {
  const { phone, whatsappNumber, whatsappMessage } = await getSettings();
  return (
    <nav
      aria-label="Call or message us"
      className="contact-bar pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-between px-4 pb-[calc(0.875rem+env(safe-area-inset-bottom))] low:pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <a
        href={phoneHref(phone)}
        aria-label={`Call ${formatPhone(phone)}`}
        className={cn(buttonClasses, "bg-blue")}
      >
        <Phone aria-hidden className="size-5.5 stroke-2" />
      </a>
      <a
        href={whatsappHref(whatsappNumber, whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className={cn(buttonClasses, "bg-green")}
      >
        <WhatsAppIcon aria-hidden className="size-6.5" />
      </a>
    </nav>
  );
}
