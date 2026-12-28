"use server";

import { after } from "next/server";
import { getEmailSettings, getSupabaseSettings } from "@/config/server-settings";
import { sendEmail, type EmailMessage } from "@/lib/email/service";
import { buildInquiryEmail, type InquiryLine } from "@/lib/inquiry/email-content";
import { createRateLimiter } from "@/lib/inquiry/rate-limit";
import { looksAutomated } from "@/lib/inquiry/spam";
import { getSettings } from "@/lib/site";
import { createVisitorClient } from "@/lib/supabase/cached-reader";
import { visitorAddress } from "@/lib/visitor-address";
import { contactSchema, quoteSchema, type InquiryStatus } from "@/schemas/inquiry";

const TEN_MINUTES = 10 * 60 * 1000;
const allowVisitor = createRateLimiter({ limit: 5, windowMs: TEN_MINUTES });
/** Protects the inbox even if someone sends from many addresses. */
const allowSite = createRateLimiter({ limit: 60, windowMs: 60 * 60 * 1000 });
/** The database has its own limit per hour, for messages that do not come through this website. */
const TOO_MANY = "PT429";

type Answers = Record<"name" | "phone" | "email", string> &
  Partial<Record<"company" | "item" | "capacity" | "location" | "message", string>>;

const LINES: [keyof Answers, label: string][] = [
  ["item", "Needs"],
  ["capacity", "Capacity"],
  ["location", "Location"],
  ["name", "Name"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["company", "Company"],
  ["message", "Message"],
];

/** Puts the enquiry on the Enquiries page of the admin panel. A visitor may add one but never read one. */
async function store(kind: "quote" | "contact", answers: Answers) {
  const connection = getSupabaseSettings();
  if (!connection) return "not-configured";
  const { error } = await createVisitorClient(connection)
    .from("enquiries")
    .insert({ kind, ...answers });
  if (!error) return "stored";
  if (error.code === TOO_MANY) return "rate-limited";
  console.error(`[inquiry] The enquiry was not stored: ${error.code ?? ""} ${error.message}`);
  return "failed";
}

/** Who gets the enquiries is set in the admin panel. Without a list: the email address of the business. */
async function notify(email: Omit<EmailMessage, "to">) {
  const { inquiryEmails, email: businessEmail } = await getSettings();
  const result = await sendEmail({
    ...email,
    to: inquiryEmails.length > 0 ? inquiryEmails : [businessEmail],
  });
  if (result === "not-configured")
    console.warn("[email] Not set up, so no email was sent for a new enquiry.");
  return result;
}

/**
 * "sent" means the enquiry is safe: stored in the database, or accepted by the email provider.
 * Once it is stored the email is only a message that something came in, so the visitor does not wait for it.
 */
async function deliver(
  kind: "quote" | "contact",
  subject: string,
  { website, typingMs, ...answers }: Answers & { website: string; typingMs: number },
): Promise<InquiryStatus> {
  if (!getSupabaseSettings() && !getEmailSettings()) {
    console.warn("[inquiry] Neither the database nor email is configured, so an enquiry was not sent.");
    return "not-configured";
  }
  if (looksAutomated({ website, typingMs })) return "failed";

  if (!allowVisitor(await visitorAddress()) || !allowSite("site")) return "rate-limited";

  const lines = LINES.map(([key, label]): InquiryLine => [label, answers[key] ?? ""]);
  const email = { subject, replyTo: answers.email || undefined, ...buildInquiryEmail(subject, lines) };

  const stored = await store(kind, answers);
  if (stored === "stored") {
    after(() => notify(email));
    return "sent";
  }
  if (stored === "rate-limited") return "rate-limited";
  const emailed = await notify(email);
  if (emailed !== "not-configured") return emailed;
  return stored;
}

export async function submitContact(input: unknown): Promise<InquiryStatus> {
  const { data } = contactSchema.safeParse(input);
  return data ? deliver("contact", `Website message from ${data.name}`, data) : "invalid";
}

export async function submitQuote(input: unknown): Promise<InquiryStatus> {
  const { data } = quoteSchema.safeParse(input);
  return data ? deliver("quote", `Enquiry: ${data.item}`, data) : "invalid";
}
