type BucketState = {
  timestamps: number[];
  active: number;
};

const buckets = new Map<string, BucketState>();

export type RateLimitConfig = {
  maxRequests: number;
  windowMs: number;
  maxConcurrent: number;
};

export type RateLimitResult =
  | { ok: true; release: () => void }
  | { ok: false; retryAfterSec: number; reason: "rate_limit" | "concurrency" };

export function checkEltisRateLimit(
  userId: string,
  bucketName: string,
  config: RateLimitConfig,
  now = Date.now(),
): RateLimitResult {
  const key = `${bucketName}:${userId}`;
  const state = buckets.get(key) ?? { timestamps: [], active: 0 };
  const cutoff = now - config.windowMs;
  state.timestamps = state.timestamps.filter((ts) => ts > cutoff);

  if (state.active >= config.maxConcurrent) {
    buckets.set(key, state);
    return { ok: false, retryAfterSec: 2, reason: "concurrency" };
  }

  if (state.timestamps.length >= config.maxRequests) {
    const oldest = state.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + config.windowMs - now) / 1000));
    buckets.set(key, state);
    return { ok: false, retryAfterSec, reason: "rate_limit" };
  }

  state.timestamps.push(now);
  state.active += 1;
  buckets.set(key, state);

  let released = false;
  return {
    ok: true,
    release: () => {
      if (released) return;
      released = true;
      const current = buckets.get(key);
      if (!current) return;
      current.active = Math.max(0, current.active - 1);
      if (current.active === 0 && current.timestamps.length === 0) {
        buckets.delete(key);
      }
    },
  };
}

export function resetEltisRateLimitsForTests(): void {
  buckets.clear();
}
