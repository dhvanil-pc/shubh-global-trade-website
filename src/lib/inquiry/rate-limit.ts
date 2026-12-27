/** Simple in-memory limit. Resets when the server restarts and is counted per server process. */
export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

const MAX_KEYS = 5000;

export function createRateLimiter({ limit, windowMs }: RateLimitOptions) {
  const attempts = new Map<string, number[]>();

  function isAllowed(key: string, now: number = Date.now()): boolean {
    if (attempts.size > MAX_KEYS) {
      for (const [entry, times] of attempts) {
        if (times.every((time) => now - time >= windowMs)) attempts.delete(entry);
      }
    }
    const recent = (attempts.get(key) ?? []).filter((time) => now - time < windowMs);
    const allowed = recent.length < limit;
    if (allowed) recent.push(now);
    attempts.set(key, recent);
    return allowed;
  }

  /** Clears one key, for example after the right password. */
  return Object.assign(isAllowed, { forget: (key: string) => void attempts.delete(key) });
}
