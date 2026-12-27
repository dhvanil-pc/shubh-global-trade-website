/** The forms that have "Write with AI". */
export type TextKind = "product" | "service" | "question" | "model";

export interface WrittenText {
  /** New texts by form field, for example shortDescription. */
  texts: Record<string, string | number | null | string[] | { label: string; value: string }[]>;
  /** Numbers and promises in them that the owner did not give. */
  check: string[];
}
