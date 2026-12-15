type BucketEntry = number[];

const rateLimitStore = new Map<string, BucketEntry>();

/**
 * Extracts best-effort client IP address from Next.js Request headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

/**
 * Sliding-window in-memory rate limiter keyed by route + client identifier.
 */
export function checkRateLimit(
  namespace: string,
  identifier: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number } {
  const key = `${namespace}:${identifier}`;
  const now = Date.now();
  const recent = (rateLimitStore.get(key) || []).filter((ts) => now - ts < windowMs);

  if (recent.length >= maxRequests) {
    rateLimitStore.set(key, recent);
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  rateLimitStore.set(key, recent);

  // Prevent unbounded growth across long-lived warm lambdas
  if (rateLimitStore.size > 2000) {
    for (const [k, timestamps] of Array.from(rateLimitStore.entries())) {
      const active = timestamps.filter((ts: number) => now - ts < windowMs);
      if (active.length === 0) {
        rateLimitStore.delete(k);
      } else {
        rateLimitStore.set(k, active);
      }
    }
  }

  return { allowed: true, remaining: Math.max(0, maxRequests - recent.length) };
}
