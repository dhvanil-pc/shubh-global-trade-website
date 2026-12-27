import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { enquiryLinks } from "@/lib/admin/enquiry-links";
import { cn } from "@/lib/utils";
import type { EnquirySummary } from "@/types/enquiry";

interface EnquiryContactProps {
  enquiry: Pick<EnquirySummary, "name" | "phone" | "item">;
  companyName: string;
  /** Without edges on a computer, for a closed enquiry, so the open ones stand out. */
  isQuiet?: boolean;
  /** Two squares on every screen, where there is no room for the number. */
  isCompact?: boolean;
}

/**
 * Call and WhatsApp on a row that opens the enquiry: they sit above it and work on their own.
 * Two 44px squares on phones and tablets; from 1280 the number and the name are written on them.
 */
export function EnquiryContact({ enquiry, companyName, isQuiet, isCompact }: EnquiryContactProps) {
  const { number, call, whatsapp } = enquiryLinks(enquiry, companyName);
  const button = cn(
    "relative z-10",
    isCompact ? "size-11 p-0" : "max-xl:size-11 max-xl:p-0",
    isQuiet && "xl:border-transparent xl:bg-transparent xl:hover:bg-white",
  );
  return (
    <div className="flex shrink-0 gap-2">
      <Button asChild variant="outline" size="sm" className={cn(button, !isCompact && "xl:w-44")}>
        <a href={call} aria-label={`Call ${enquiry.name}, ${number}`}>
          <Phone aria-hidden />
          <span className={cn("figures", isCompact ? "hidden" : "max-xl:hidden")}>{number}</span>
        </a>
      </Button>
      <Button asChild variant="outline" size="sm" className={button}>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${enquiry.name}, ${number}`}
        >
          <WhatsAppIcon aria-hidden className="text-green" />
          <span className={isCompact ? "hidden" : "max-xl:hidden"}>WhatsApp</span>
        </a>
      </Button>
    </div>
  );
}
