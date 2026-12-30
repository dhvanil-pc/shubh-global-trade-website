/** Simple in-memory limit. Resets when the server restarts and is counted per server process. */
export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  /** How many people are remembered at once. After that the ones who were quiet for longest are forgotten. */
  maxKeys?: number;
}

export function createRateLimiter({ limit, windowMs, maxKeys = 10_000 }: RateLimitOptions) {
  /** The one who tried last stands at the end. */
  const attempts = new Map<string, number[]>();

  function isAllowed(key: string, now: number = Date.now()): boolean {
    const recent = (attempts.get(key) ?? []).filter((time) => now - time < windowMs);
    const allowed = recent.length < limit;
    if (allowed) recent.push(now);
    attempts.delete(key);
    attempts.set(key, recent);
    if (attempts.size > maxKeys) attempts.delete(attempts.keys().next().value!);
    return allowed;
  }

  return Object.assign(isAllowed, {
    /** Clears one key, for example after the right password. */
    forget: (key: string) => void attempts.delete(key),
    /** Takes back the last try only. The ones before it still count. */
    takeBack: (key: string) => void attempts.get(key)?.pop(),
  });
}
