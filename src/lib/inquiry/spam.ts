const MIN_FILL_MS = 2500;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

/** True when the hidden field was filled in, or the form was sent faster than a person can type. */
export function looksAutomated(
  input: { website: string; startedAt: number },
  now: number = Date.now(),
): boolean {
  const elapsed = now - input.startedAt;
  return input.website.trim() !== "" || elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS;
}
