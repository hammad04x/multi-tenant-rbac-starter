import { TooManyRequestsError } from "../utils/CustomError.js";

const buckets = new Map();

/**
 * Simple sliding-window IP rate limiter for sensitive auth endpoints.
 */
export const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 60, message } = {}) => {
  return (req, res, next) => {
    const now = Date.now();
    const key = `${req.ip || req.socket?.remoteAddress || "unknown"}:${req.baseUrl}`;
    const entry = buckets.get(key);

    if (!entry || now - entry.windowStart >= windowMs) {
      buckets.set(key, { windowStart: now, count: 1 });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retrySecs = Math.ceil((entry.windowStart + windowMs - now) / 1000);
      res.setHeader("Retry-After", String(Math.max(1, retrySecs)));
      return next(
        new TooManyRequestsError(
          message || `Too many requests. Please try again in ${retrySecs}s.`
        )
      );
    }

    return next();
  };
};
