import Redis from "ioredis";
import { InternalServerError } from "../common/utils/CustomError.js";

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const globalForRedis = globalThis;

const redis =
  globalForRedis.redis ||
  new Redis(REDIS_URL, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    retryStrategy(times) {
      return Math.min(times * 200, 3000);
    },
  });

if (!globalForRedis.redis) {
  redis.on("ready", () => {
    console.log("[Redis] Connected and working");
  });
  redis.on("error", (err) => {
    console.error("[Redis] Connection error:", err.message);
  });
  globalForRedis.redis = redis;
}

export const ensureRedisReady = async () => {
  if (redis.status === "ready") return redis;
  try {
    await redis.ping();
    return redis;
  } catch {
    throw new InternalServerError("Redis service is currently unavailable");
  }
};

export default redis;
