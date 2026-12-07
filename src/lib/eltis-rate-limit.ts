import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type BucketState = {
  timestamps: number[];
  active: number;
  lastSeenAt: number;
};

const buckets = new Map<string, BucketState>();
const concurrencyCounts = new Map<string, { active: number; updatedAt: number }>();
const BUCKET_TTL_MS = 10 * 60_000;

export type RateLimitConfig = {
  maxRequests: number;
  windowMs: number;
  maxConcurrent: number;
};

export type RateLimitResult =
  | { ok: true; release: () => void }
  | { ok: false; retryAfterSec: number; reason: "rate_limit" | "concurrency" };

export type RateWindowClient = {
  from: (table: string) => {
    select: (cols: string) => {
      eq: (col: string, val: string) => {
        eq: (col: string, val: string) => {
          eq: (col: string, val: string) => {
            maybeSingle: () => Promise<{ data: { used: number } | null; error: unknown }>;
          };
        };
      };
    };
    insert: (row: {
      account_key: string;
      action: string;
      window_start: string;
      used: number;
    }) => Promise<{ error: { code?: string } | null }>;
    update: (patch: { used: number }) => {
      eq: (col: string, val: string) => {
        eq: (col: string, val: string) => {
          eq: (col: string, val: string) => {
            eq: (col: string, val: number) => {
              select: (cols: string) => {
                maybeSingle: () => Promise<{ data: { used: number } | null; error: unknown }>;
              };
            };
          };
        };
      };
    };
  };
};

function pruneStaleBuckets(now: number, maxAgeMs = BUCKET_TTL_MS): void {
  if (buckets.size > 64) {
    for (const [key, entry] of buckets.entries()) {
      if (entry.active === 0 && now - entry.lastSeenAt > maxAgeMs) {
        buckets.delete(key);
      }
    }
  }
  if (concurrencyCounts.size > 64) {
    for (const [key, entry] of concurrencyCounts.entries()) {
      if (entry.active === 0 && now - entry.updatedAt > maxAgeMs) {
        concurrencyCounts.delete(key);
      }
    }
  }
}

export function checkEltisRateLimit(
  userId: string,
  bucketName: string,
  config: RateLimitConfig,
  now = Date.now(),
): RateLimitResult {
  pruneStaleBuckets(now);
  const key = `${bucketName}:${userId}`;
  const state = buckets.get(key) ?? { timestamps: [], active: 0, lastSeenAt: now };
  const cutoff = now - config.windowMs;
  state.timestamps = state.timestamps.filter((ts) => ts > cutoff);
  state.lastSeenAt = now;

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
      current.lastSeenAt = Date.now();
      if (current.active === 0 && current.timestamps.length === 0) {
        buckets.delete(key);
      }
    },
  };
}

function getRateWindowDb(): RateWindowClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as RateWindowClient;
}

function accountKeyFor(userId: string): string {
  return createHash("sha256").update(`google:${userId}`).digest("hex");
}

function acquireConcurrencySlot(key: string, maxConcurrent: number, now: number): (() => void) | null {
  pruneStaleBuckets(now);
  const entry = concurrencyCounts.get(key) ?? { active: 0, updatedAt: now };
  if (entry.active >= maxConcurrent) {
    return null;
  }
  entry.active += 1;
  entry.updatedAt = now;
  concurrencyCounts.set(key, entry);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const cur = concurrencyCounts.get(key);
    if (!cur) return;
    cur.active = Math.max(0, cur.active - 1);
    cur.updatedAt = Date.now();
    if (cur.active === 0) concurrencyCounts.delete(key);
  };
}

/**
 * Distributed rate limiter backed by `public.sparky_rate_windows` when Supabase credentials
 * are configured, falling back cleanly to the in-memory limiter in local/test runs.
 */
export async function checkDistributedEltisRateLimit(
  userId: string,
  bucketName: string,
  config: RateLimitConfig,
  options?: { now?: number; db?: RateWindowClient | null },
): Promise<RateLimitResult> {
  const now = options?.now ?? Date.now();
  const db = options?.db !== undefined ? options.db : getRateWindowDb();
  if (!db) {
    return checkEltisRateLimit(userId, bucketName, config, now);
  }

  const key = `${bucketName}:${userId}`;
  const releaseConcurrency = acquireConcurrencySlot(key, config.maxConcurrent, now);
  if (!releaseConcurrency) {
    return { ok: false, retryAfterSec: 2, reason: "concurrency" };
  }

  const windowMs = Math.max(1000, config.windowMs);
  const windowStartMs = Math.floor(now / windowMs) * windowMs;
  const windowStartIso = new Date(windowStartMs).toISOString();
  const retryAfterSec = Math.max(1, Math.ceil((windowStartMs + windowMs - now) / 1000));
  const accountKey = accountKeyFor(userId);

  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const existing = await db
        .from("sparky_rate_windows")
        .select("used")
        .eq("account_key", accountKey)
        .eq("action", bucketName)
        .eq("window_start", windowStartIso)
        .maybeSingle();

      if (existing.error) {
        break;
      }

      if (!existing.data) {
        const inserted = await db.from("sparky_rate_windows").insert({
          account_key: accountKey,
          action: bucketName,
          window_start: windowStartIso,
          used: 1,
        });
        if (!inserted.error) {
          return { ok: true, release: releaseConcurrency };
        }
        if (inserted.error.code === "23505") {
          continue;
        }
        break;
      }

      if (existing.data.used >= config.maxRequests) {
        releaseConcurrency();
        return { ok: false, retryAfterSec, reason: "rate_limit" };
      }

      const updated = await db
        .from("sparky_rate_windows")
        .update({ used: existing.data.used + 1 })
        .eq("account_key", accountKey)
        .eq("action", bucketName)
        .eq("window_start", windowStartIso)
        .eq("used", existing.data.used)
        .select("used")
        .maybeSingle();

      if (updated.data) {
        return { ok: true, release: releaseConcurrency };
      }
    }
  } catch {
    // Fall back to in-memory limiter if DB call fails transiently
  }

  releaseConcurrency();
  return checkEltisRateLimit(userId, bucketName, config, now);
}

export function resetEltisRateLimitsForTests(): void {
  buckets.clear();
  concurrencyCounts.clear();
}
