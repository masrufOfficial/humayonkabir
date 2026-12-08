interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - params.windowMs;

  const existing = buckets.get(params.key) ?? { timestamps: [] };
  existing.timestamps = existing.timestamps.filter((t) => t > windowStart);

  if (existing.timestamps.length >= params.limit) {
    const oldest = existing.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + params.windowMs - now) / 1000));
    buckets.set(params.key, existing);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  existing.timestamps.push(now);
  buckets.set(params.key, existing);

  // Periodic cleanup to keep memory bounded
  if (buckets.size > 5000) {
    buckets.forEach((b, k) => {
      if (b.timestamps.every((t) => t <= windowStart)) {
        buckets.delete(k);
      }
    });
  }

  return {
    allowed: true,
    remaining: Math.max(0, params.limit - existing.timestamps.length),
    retryAfterSec: 0,
  };
}
