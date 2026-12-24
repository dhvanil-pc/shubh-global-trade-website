"use server";

import { headers } from "next/headers";
import { getEmailSettings } from "@/config/server-settings";
import { sendEmail } from "@/lib/email/service";
import { buildInquiryEmail, type InquiryLine } from "@/lib/inquiry/email-content";
import { createRateLimiter } from "@/lib/inquiry/rate-limit";
import { looksAutomated } from "@/lib/inquiry/spam";
import { contactSchema, quoteSchema, type InquiryStatus } from "@/schemas/inquiry";

const TEN_MINUTES = 10 * 60 * 1000;
const allowVisitor = createRateLimiter({ limit: 5, windowMs: TEN_MINUTES });
/** Protects the inbox even if someone sends from many addresses. */
const allowSite = createRateLimiter({ limit: 60, windowMs: 60 * 60 * 1000 });

interface Inquiry {
  subject: string;
  email: string;
  lines: InquiryLine[];
  guard: { website: string; startedAt: number };
}

async function deliver({ subject, email, lines, guard }: Inquiry): Promise<InquiryStatus> {
  if (!getEmailSettings()) {
    console.warn("[inquiry] Email is not configured, so an inquiry was not sent.");
    return "not-configured";
  }
  if (looksAutomated(guard)) return "failed";

  const requestHeaders = await headers();
  const visitor = requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowVisitor(visitor) || !allowSite("site")) return "rate-limited";

  return sendEmail({ subject, replyTo: email || undefined, ...buildInquiryEmail(subject, lines) });
}

export async function submitContact(input: unknown): Promise<InquiryStatus> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return "invalid";
  const data = parsed.data;
  return deliver({
    subject: `Website message from ${data.name}`,
    email: data.email,
    guard: data,
    lines: [
      ["Name", data.name],
      ["Phone", data.phone],
      ["Email", data.email],
      ["Message", data.message],
    ],
  });
}

export async function submitQuote(input: unknown): Promise<InquiryStatus> {
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success) return "invalid";
  const data = parsed.data;
  return deliver({
    subject: `Enquiry: ${data.item}`,
    email: data.email,
    guard: data,
    lines: [
      ["Needs", data.item],
      ["Capacity", data.capacity],
      ["Location", data.location],
      ["Name", data.name],
      ["Phone", data.phone],
      ["Email", data.email],
      ["Company", data.company],
      ["Details", data.message],
    ],
  });
}
