import type { NextFunction, Request, Response } from "express";
import { TooManyRequestsError } from "../errors.js";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
}

/**
 * In-memory fixed-window rate limiter keyed by client IP and route,
 * with bounded map pruning to prevent unbounded memory growth.
 */
export function createRateLimiter({ windowMs, maxRequests }: RateLimitOptions) {
  const store = new Map<string, RateLimitEntry>();

  function pruneExpired(now: number): void {
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(key);
      }
    }
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    if (store.size > 5000) {
      pruneExpired(now);
    }

    const key = `${req.ip ?? "unknown"}:${req.baseUrl}${req.path}`;
    const existing = store.get(key);

    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= maxRequests) {
      const retryAfterSeconds = Math.ceil((existing.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(Math.max(1, retryAfterSeconds)));
      return next(new TooManyRequestsError());
    }

    existing.count += 1;
    next();
  };
}
