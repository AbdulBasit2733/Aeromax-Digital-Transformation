export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp in seconds
  retryAfter: number; // Seconds until reset
}

interface RateLimitRecord {
  timestamps: number[];
  blockedUntil?: number;
}

// Global in-memory map persisted across invocations in Node runtime
const rateLimitStores = new Map<string, Map<string, RateLimitRecord>>();

// Periodic cleanup to avoid memory leaks
let lastCleanup = Date.now();
function cleanupExpiredStores() {
  const now = Date.now();
  if (now - lastCleanup < 60_000) return; // run at most once a minute
  lastCleanup = now;

  for (const [, store] of rateLimitStores.entries()) {
    for (const [key, record] of store.entries()) {
      record.timestamps = record.timestamps.filter((ts) => now - ts < 3600_000);
      if (record.timestamps.length === 0 && (!record.blockedUntil || record.blockedUntil < now)) {
        store.delete(key);
      }
    }
  }
}

export interface RateLimiterOptions {
  windowMs: number; // e.g. 15 * 60 * 1000
  max: number; // e.g. 5
  prefix?: string;
  blockDurationMs?: number; // Optional lockout duration on violation
}

export function createRateLimiter(options: RateLimiterOptions) {
  const {
    windowMs,
    max,
    prefix = "global",
    blockDurationMs = windowMs,
  } = options;

  if (!rateLimitStores.has(prefix)) {
    rateLimitStores.set(prefix, new Map<string, RateLimitRecord>());
  }
  const store = rateLimitStores.get(prefix)!;

  return {
    async check(identifier: string): Promise<RateLimitResult> {
      cleanupExpiredStores();
      const now = Date.now();
      const windowStart = now - windowMs;

      let record = store.get(identifier);
      if (!record) {
        record = { timestamps: [] };
        store.set(identifier, record);
      }

      // Check if currently hard-blocked
      if (record.blockedUntil && record.blockedUntil > now) {
        const retryAfter = Math.ceil((record.blockedUntil - now) / 1000);
        return {
          success: false,
          limit: max,
          remaining: 0,
          reset: Math.ceil(record.blockedUntil / 1000),
          retryAfter,
        };
      }

      // Filter out timestamps outside window
      record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

      if (record.timestamps.length >= max) {
        // Trigger block duration
        record.blockedUntil = now + blockDurationMs;
        const retryAfter = Math.ceil(blockDurationMs / 1000);
        return {
          success: false,
          limit: max,
          remaining: 0,
          reset: Math.ceil(record.blockedUntil / 1000),
          retryAfter,
        };
      }

      // Allow request & register timestamp
      record.timestamps.push(now);
      const remaining = max - record.timestamps.length;
      const oldestInWindow = record.timestamps[0] || now;
      const reset = Math.ceil((oldestInWindow + windowMs) / 1000);

      return {
        success: true,
        limit: max,
        remaining,
        reset,
        retryAfter: 0,
      };
    },

    reset(identifier: string) {
      store.delete(identifier);
    },

    getStoreSummary() {
      const now = Date.now();
      const active: { key: string; count: number; blockedUntil?: number }[] = [];
      for (const [key, record] of store.entries()) {
        const valid = record.timestamps.filter((ts) => ts > now - windowMs);
        if (valid.length > 0 || (record.blockedUntil && record.blockedUntil > now)) {
          active.push({
            key,
            count: valid.length,
            blockedUntil: record.blockedUntil && record.blockedUntil > now ? record.blockedUntil : undefined,
          });
        }
      }
      return active;
    },
  };
}

// Preset instances
export const authRateLimiter = createRateLimiter({
  prefix: "auth",
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 failed/login attempts per window
  blockDurationMs: 15 * 60 * 1000,
});

export const contactRateLimiter = createRateLimiter({
  prefix: "contact",
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5, // 5 messages per window
  blockDurationMs: 10 * 60 * 1000,
});

export function getClientIp(headers: Headers): string {
  // Only trust CF-Connecting-IP when explicitly behind Cloudflare; otherwise Nginx X-Real-IP is authoritative.
  if (process.env.TRUST_CLOUDFLARE === "true") {
    const cfIp = headers.get("cf-connecting-ip");
    if (cfIp) return cfIp.trim();
  }

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return "127.0.0.1";
}
