import { findUnsupported } from "@/lib/ai/instructions";
import type { WrittenText } from "@/types/ai";

/** Whole sentences. A wrong number cannot be cut out of them, so the owner is asked to check it. */
const PROSE = ["name", "shortDescription", "description", "answer"];

/** All the words of a value, whatever its shape. */
const wordsOf = (value: unknown): string =>
  value && typeof value === "object" ? Object.values(value).map(wordsOf).join("\n") : String(value ?? "");

/**
 * The AI is told to use only what the owner gave, and here it is checked. A size, a detail or a line of a list
 * with a number, a certificate or a promise that nobody gave is thrown away. In a sentence it is marked.
 */
export function keepFacts(texts: WrittenText["texts"], given: string): WrittenText {
  const kept: WrittenText = { texts: {}, check: {}, leftOut: [] };
  const leftOut = new Set<string>();
  const isGiven = (value: unknown) => {
    const invented = findUnsupported(wordsOf(value), given);
    for (const words of invented) leftOut.add(words);
    return invented.length === 0;
  };
  for (const [field, value] of Object.entries(texts)) {
    if (PROSE.includes(field)) {
      kept.texts[field] = value;
      const invented = findUnsupported(wordsOf(value), given);
      if (invented.length > 0) kept.check[field] = invented;
    } else if (Array.isArray(value)) {
      kept.texts[field] = (value as unknown[]).filter(isGiven) as typeof value;
    } else {
      kept.texts[field] = isGiven(value) ? value : typeof value === "string" ? "" : null;
    }
  }
  kept.leftOut = [...leftOut];
  return kept;
}
