import type { Request, Response, NextFunction } from "express";

interface RateBucket {
  timestamps: number[];
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 15;
const CLEANUP_INTERVAL_MS = 60_000;
const MAX_BUCKETS = 20_000;
const buckets = new Map<string, RateBucket>();
let lastCleanupAt = 0;

function getClientIp(req: Request): string {
  // Never trust X-Forwarded-For directly: clients can supply it themselves.
  // Express's req.ip honors only explicitly configured trusted proxies.
  return req.ip || req.socket.remoteAddress || "unknown";
}

/**
 * Lightweight in-memory sliding-window rate limiter:
 * max 15 POST requests per minute per IP.
 */
export function postRateLimiter(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const ip = getClientIp(req);
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  if (now - lastCleanupAt >= CLEANUP_INTERVAL_MS) {
    for (const [key, entry] of buckets) {
      entry.timestamps = entry.timestamps.filter((timestamp) => timestamp > cutoff);
      if (entry.timestamps.length === 0) {
        buckets.delete(key);
      }
    }
    lastCleanupAt = now;
  }

  const bucket = buckets.get(ip);
  if (!bucket && buckets.size >= MAX_BUCKETS) {
    res.setHeader("Retry-After", "60");
    res.status(429).json({
      error: "Rate limit capacity reached. Retry in 60s.",
    });
    return;
  }

  const activeBucket = bucket ?? { timestamps: [] };
  activeBucket.timestamps = activeBucket.timestamps.filter((t) => t > cutoff);

  if (activeBucket.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = activeBucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    res.setHeader("Retry-After", String(retryAfterSec));
    res.status(429).json({
      error: `Rate limit exceeded (max ${MAX_REQUESTS_PER_WINDOW} requests per minute). Retry in ${retryAfterSec}s.`,
    });
    return;
  }

  activeBucket.timestamps.push(now);
  buckets.set(ip, activeBucket);

  next();
}
