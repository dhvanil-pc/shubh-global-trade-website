import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { enquiryLinks } from "@/lib/admin/enquiry-links";
import type { EnquirySummary } from "@/types/enquiry";

interface EnquiryContactProps {
  enquiry: Pick<EnquirySummary, "name" | "phone" | "item">;
  companyName: string;
}

/** Call and WhatsApp on a row that opens the enquiry: two squares that sit above it and work on their own. */
export function EnquiryContact({ enquiry, companyName }: EnquiryContactProps) {
  const { hasNumber, number, call, whatsapp } = enquiryLinks(enquiry, companyName);
  if (!hasNumber) return null;
  return (
    <div className="flex shrink-0 gap-2">
      <Button asChild variant="outline" size="icon" className="relative z-10 border-line">
        <a href={call} aria-label={`Call ${enquiry.name}, ${number}`} title={`Call ${number}`}>
          <Phone aria-hidden />
        </a>
      </Button>
      <Button asChild variant="outline" size="icon" className="relative z-10 border-line">
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${enquiry.name}, ${number}`}
          title="WhatsApp"
        >
          <WhatsAppIcon aria-hidden className="text-green" />
        </a>
      </Button>
    </div>
  );
}
