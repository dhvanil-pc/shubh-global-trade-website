const MIN_TYPING_MS = 2500;

/** True when the hidden field was filled in, or the form was sent faster than a person can type. */
export function looksAutomated(input: { website: string; typingMs: number }): boolean {
  return input.website.trim() !== "" || input.typingMs < MIN_TYPING_MS;
}
