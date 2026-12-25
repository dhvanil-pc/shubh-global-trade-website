"use server";

import { z } from "zod";
import { findUnsupported, hasContactDetails, instructionsFor } from "@/lib/ai/instructions";
import { askAi, type AiProblem } from "@/lib/ai/service";
import { failure, type ActionResult } from "@/lib/admin/result";
import { INVALID } from "@/lib/admin/save-item";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createRateLimiter } from "@/lib/inquiry/rate-limit";
import type { TextKind, WrittenText } from "@/types/ai";

/** "Write with AI": a suggestion for the texts of one form. Nothing is saved here. */

const isAllowed = createRateLimiter({ limit: 10, windowMs: 60_000 });

const PROBLEMS: Record<AiProblem, string> = {
  "not-configured": "Writing with AI is not set up on this website.",
  "wrong-key": "Google does not accept the AI key of this website. Your text is unchanged.",
  limit: "The free AI limit is reached for now. Try again later, or write the text yourself.",
  failed: "The free AI is busy right now. Your text is unchanged. Try again in a minute.",
};

const line = z.string().max(300).optional();
const lines = z.array(z.string().max(300)).max(40).optional();
const longText = z.string().max(6000).optional();

/** The only parts of a form that may go to the AI. Everything else that is sent here is dropped. */
const requestSchema = z.object({
  kind: z.enum(["product", "service", "question"]),
  words: z.string().trim().max(1000),
  page: z.object({
    name: line,
    question: line,
    capacityLabel: line.nullable(),
    specifications: z
      .array(z.object({ label: z.string().max(300), value: z.string().max(300) }))
      .max(40)
      .optional(),
    features: lines,
    applications: lines,
    includes: lines,
    suitedFor: lines,
    shortDescription: longText,
    description: longText,
    answer: longText,
  }),
});
type Page = z.infer<typeof requestSchema>["page"];

/** What the AI must give back, within the limits of the form it fills in. */
const text = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/\n\s*\n\s*/g, "\n\n").trim())
    .pipe(z.string().min(1).max(max));
const itemTexts = z.object({ shortDescription: text(200), description: text(5000) });
const answerSchemas: Record<TextKind, z.ZodType<Record<string, string>>> = {
  product: itemTexts,
  service: itemTexts,
  question: z
    .object({ shortAnswer: z.string(), details: z.string() })
    .transform(({ shortAnswer, details }) => ({ answer: `${shortAnswer}\n\n${details}` }))
    .pipe(z.object({ answer: text(1000) })),
};

function factsOf(page: Page): string {
  // Warranty is never written about, so the AI does not see that row either.
  const details = page.specifications?.filter(({ label }) => !/warranty/i.test(label));
  const facts: [string, string | null | undefined][] = [
    ["Name", page.name],
    ["Question", page.question],
    ["Capacity", page.capacityLabel],
    ["Technical details", details?.map(({ label, value }) => `${label}: ${value}`).join("; ")],
    ["Main points", page.features?.join("; ")],
    ["Where it is used", page.applications?.join("; ")],
    ["What we do", page.includes?.join("; ")],
    ["Suitable for", page.suitedFor?.join("; ")],
    ["Short description now", page.shortDescription],
    ["Full description now", page.description],
    ["Answer now", page.answer],
  ];
  return facts
    .filter(([, value]) => value?.trim())
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

export async function writeText(
  kind: TextKind,
  words: string,
  page: unknown,
): Promise<ActionResult<WrittenText>> {
  const { userId } = await requireAdmin();
  const { data: request } = requestSchema.safeParse({ kind, words, page });
  if (!request) return failure(INVALID);

  const { shortDescription, description, answer } = request.page;
  if (![request.words, shortDescription, description, answer].some((value) => value?.trim()))
    return failure("Write a few words first.");
  const facts = factsOf(request.page);
  const given = `${facts}\n${request.words}`;
  if (hasContactDetails(given))
    return failure("Take out the phone number or email address first. They must not go to the AI.");
  if (!isAllowed(userId)) return failure("That was a lot in a short time. Wait a minute, then try again.");

  const result = await askAi({
    ...instructionsFor(request.kind),
    input: `On the page now\n${facts || "Nothing yet."}\n\nNotes from the owner\n${
      request.words || "No notes. Make the texts that are on the page now clearer, and keep every fact."
    }`,
  });
  if (!result.ok) return failure(PROBLEMS[result.problem]);
  const { data: texts } = answerSchemas[request.kind].safeParse(result.answer);
  if (!texts) return failure("The AI gave no usable text. Your text is unchanged. Press Write text again.");
  return { ok: true, data: { texts, check: findUnsupported(Object.values(texts).join("\n"), given) } };
}
