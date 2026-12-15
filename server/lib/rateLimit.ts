export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxKeys?: number;
}

/**
 * Sliding-window in-memory rate limiter for API routes (best-effort defense-in-depth
 * across requests handled by a warm serverless instance).
 */
export function createRateLimiter({ windowMs, maxRequests, maxKeys = 500 }: RateLimiterOptions) {
  const hits = new Map<string, number[]>();

  return {
    isLimited(key: string): boolean {
      const now = Date.now();
      const recent = (hits.get(key) ?? []).filter(timestamp => now - timestamp < windowMs);
      if (recent.length >= maxRequests) {
        hits.set(key, recent);
        return true;
      }

      recent.push(now);
      hits.set(key, recent);

      // Prune stale keys periodically to bound memory usage
      if (hits.size > maxKeys) {
        for (const [entryKey, timestamps] of hits) {
          if (timestamps.every(timestamp => now - timestamp >= windowMs)) {
            hits.delete(entryKey);
          }
        }
      }
      return false;
    }
  };
}

