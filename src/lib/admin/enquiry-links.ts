import { formatPhone, phoneHref, whatsappHref } from "@/lib/site/contact";
import { toInternational } from "@/schemas/inquiry";
import type { Enquiry } from "@/types/enquiry";

/** Everything needed to answer an enquiry. Visitors type their number in many ways; here it is always complete. */
export function enquiryLinks(
  { name, phone, item }: Pick<Enquiry, "name" | "phone" | "item">,
  companyName: string,
) {
  const number = toInternational(phone);
  const about = item ? ` about ${item}` : "";
  return {
    number: formatPhone(number),
    call: phoneHref(number),
    whatsapp: whatsappHref(
      number,
      `Hello ${name}, this is ${companyName}. Thank you for your enquiry${about}.`,
    ),
    emailSubject: `Your enquiry${about}`,
  };
}
