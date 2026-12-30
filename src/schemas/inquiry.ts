import { z } from "zod";
import { formContent } from "@/content/form";
import { isPhoneNumber } from "@/lib/site/contact";

/** Zod normally builds code at run time, which the site's content security policy forbids. */
z.config({ jitless: true });

const messages = formContent.validation;
const shortText = (max: number) => z.string().trim().max(max, messages.fieldTooLong);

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
  /** From opening the form to sending it, measured by the visitor's own clock from start to end. */
  typingMs: z.number(),
};

export const contactSchema = z.object({
  ...contactDetails,
  ...spamGuard,
  /* "Call me" is enough: with a name and a number it is a customer. */
  message: z.string().trim().min(1, messages.messageRequired).max(2000, messages.messageTooLong),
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
