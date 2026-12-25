/** The forms that have "Write with AI". */
export type TextKind = "product" | "service" | "question";

export interface WrittenText {
  /** New texts by form field, for example shortDescription. */
  texts: Record<string, string>;
  /** Numbers and promises in them that the owner did not give. */
  check: string[];
}
