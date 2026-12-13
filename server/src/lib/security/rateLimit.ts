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
 * Simple in-memory fixed-window rate limiter keyed by client IP and route.
 */
export function createRateLimiter({ windowMs, maxRequests }: RateLimitOptions) {
  const store = new Map<string, RateLimitEntry>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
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
