import { Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { phoneHref, whatsappHref } from "@/config/settings";

const actionClasses =
  "flex min-h-14 items-center justify-center gap-2 text-[min(1rem,5vw)] font-semibold text-blue active:bg-mist";

/**
 * Call and WhatsApp, always in thumb reach on phones.
 * Hidden while typing, while the menu is open (it has its own Call button), while a form is on the screen
 * (`data-clear-contact-bar`), and on pages marked with `data-hide-contact-bar` (see globals.css).
 */
export function MobileContactBar() {
  return (
    <div className="contact-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-2 divide-x divide-line">
        <li>
          <a href={phoneHref()} className={actionClasses}>
            <Phone aria-hidden className="size-5 shrink-0 stroke-[1.75]" />
            Call
          </a>
        </li>
        <li>
          <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className={actionClasses}>
            <SiWhatsapp aria-hidden className="size-5 shrink-0 text-green" />
            WhatsApp
          </a>
        </li>
      </ul>
    </div>
  );
}
