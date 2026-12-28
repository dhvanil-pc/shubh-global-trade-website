import { formatPhone, phoneHref, toInternational, whatsappHref } from "@/lib/site/contact";
import type { Enquiry } from "@/types/enquiry";

/** Everything needed to answer an enquiry. Visitors type their number in many ways; here it is always complete. */
export function enquiryLinks(
  { name, phone, item }: Pick<Enquiry, "name" | "phone" | "item">,
  companyName: string,
) {
  const number = toInternational(phone);
  const hasNumber = /\d/.test(phone);
  const about = item ? ` about ${item}` : "";
  return {
    /** False for a line without a single digit. The form refuses that, the database does not. */
    hasNumber,
    number: hasNumber ? formatPhone(number) : phone,
    call: phoneHref(number),
    whatsapp: whatsappHref(
      number,
      `Hello ${name}, this is ${companyName}. Thank you for your enquiry${about}.`,
    ),
    emailSubject: `Your enquiry${about}`,
  };
}

/**
 * The follow-up of an enquiry. It counts only while the status says so: "Contacted" and "Closed" end it.
 * `readAt` is when the server read it, so the server and the browser agree on what is overdue.
 */
export function followUpOf({ status, followUpAt }: Pick<Enquiry, "status" | "followUpAt">, readAt: number) {
  const at = status === "follow_up" ? followUpAt : null;
  return { at, isOverdue: at !== null && new Date(at).getTime() < readAt };
}
