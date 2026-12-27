/** The forms that have "Write with AI". */
export type TextKind = "product" | "service" | "question" | "model";

type WrittenValue = string | number | null | string[] | { label: string; value: string }[];

export interface WrittenText {
  /** New texts by form field, for example shortDescription. */
  texts: Record<string, WrittenValue>;
  /** For a field: numbers and promises in its text that the owner did not give. */
  check: Record<string, string[]>;
  /** The same in short facts such as a pressure or a size. Those are not offered at all. */
  leftOut: string[];
}
