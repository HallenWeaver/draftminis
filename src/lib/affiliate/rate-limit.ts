const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 5;

export function checkRateLimit(
  key: string,
  maxRequests = MAX_REQUESTS,
  windowMs = WINDOW_MS,
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= maxRequests) return false;

  bucket.count += 1;
  return true;
}

/**
 * Prefer Fly's true client IP. For X-Forwarded-For, use the rightmost hop
 * (appended by the proxy) so clients cannot spoof the left-most value.
 */
export function getClientIp(req: Request): string {
  const fly = req.headers.get("fly-client-ip")?.trim();
  if (fly) return fly;

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1]!;
  }

  return req.headers.get("x-real-ip")?.trim() ?? "unknown";
}
