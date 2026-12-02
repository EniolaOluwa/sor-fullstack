import "server-only";

/**
 * Tiny in-memory fixed-window limiter for public testimony endpoints.
 * The app runs as a single Dokploy container, so process-local state is enough
 * for basic abuse protection (it is not a security boundary).
 */

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();
const MAX_ENTRIES = 5_000;

function sweep(now: number) {
  if (buckets.size < MAX_ENTRIES) return;

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/** Returns true when the call is allowed, false when the limit is exhausted. */
export function takeRateLimitToken(
  key: string,
  limit: number,
  windowMs = 60 * 60 * 1000,
): boolean {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;

  bucket.count += 1;
  return true;
}