import { z } from "zod";
import { formContent } from "@/content/form";

/** Zod normally builds code at run time, which the site\'s content security policy forbids. */
z.config({ jitless: true });

const messages = formContent.validation;
const shortText = (max: number) => z.string().trim().max(max, messages.fieldTooLong);

/** Indian mobile and landline numbers, or a full international number. Spaces, dashes and brackets are fine. */
export function isPhoneNumber(value: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+") && !digits.startsWith("91"))
    return digits.length >= 8 && digits.length <= 15;
  const national = digits.replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[1-9]\d{9}$/.test(national);
}

/** "98988 17740" becomes "+919898817740". */
export function toInternational(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+")) return `+${digits}`;
  return `+91${digits.replace(/^(91|0)(?=\d{10}$)/, "")}`;
}

const contactDetails = {
  name: shortText(100).min(2, messages.nameRequired),
  phone: shortText(25)
    .min(1, messages.phoneRequired)
    .refine((value) => !value || isPhoneNumber(value), messages.phoneInvalid),
  email: z.union([z.literal(""), z.email(messages.emailInvalid).max(200, messages.fieldTooLong)]),
};

/** Hidden from people. Filled in by simple bots, and checked on the server. */
const spamGuard = {
  website: z.string().max(500),
  startedAt: z.number(),
};

export const contactSchema = z.object({
  ...contactDetails,
  ...spamGuard,
  message: z
    .string()
    .trim()
    .min(1, messages.messageRequired)
    .min(10, messages.messageTooShort)
    .max(2000, messages.messageTooLong),
});

export const quoteSchema = z.object({
  ...contactDetails,
  ...spamGuard,
  company: shortText(120),
  item: z.string().trim().min(1, messages.itemRequired).max(120, messages.fieldTooLong),
  capacity: shortText(80),
  location: shortText(160).min(2, messages.locationRequired),
  message: z.string().trim().max(2000, messages.messageTooLong),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;

export type InquiryStatus = "sent" | "invalid" | "rate-limited" | "not-configured" | "failed";
