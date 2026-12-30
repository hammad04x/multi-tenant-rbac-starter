import prisma from "../../config/prisma.js";
import redis from "../../config/redis.js";

const SESSION_KEY_PREFIX = "session:";
const SESSION_TOUCH_PREFIX = "session_touch:";
const SESSION_TOUCH_INTERVAL_SEC = 300; // Update DB lastActiveAt at most every 5 minutes
const REVOKED_CACHE_TTL_SEC = 24 * 60 * 60;

/**
 * Parses JWT_EXPIRES_IN strings like "1d", "7d", "12h", "30m" into a Date.
 */
export const parseExpiryToDate = (expiresIn = "1d") => {
  const now = Date.now();
  if (typeof expiresIn === "number" && Number.isFinite(expiresIn)) {
    return new Date(now + expiresIn * 1000);
  }
  const match = String(expiresIn).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return new Date(now + 24 * 60 * 60 * 1000);
  }
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return new Date(now + amount * (multipliers[unit] || 86_400_000));
};

/**
 * Extracts client IP and parsed device / browser / OS metadata from Express req.
 */
export const extractRequestMeta = (req) => {
  const forwarded = req?.headers?.["x-forwarded-for"];
  const rawIp =
    (typeof forwarded === "string" && forwarded.split(",")[0]?.trim()) ||
    req?.ip ||
    req?.socket?.remoteAddress ||
    "";
  const ipAddress = rawIp.replace(/^::ffff:/, "") || null;

  const userAgent = String(req?.headers?.["user-agent"] || "").slice(0, 500) || null;
  const ua = (userAgent || "").toLowerCase();

  let device = "Desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    device = "Tablet";
  } else if (/mobile|iphone|ipod|android.*mobi|blackberry|iemobile|opera mini/i.test(ua)) {
    device = "Mobile";
  } else if (!ua || /postman|insomnia|curl|httpie|node/i.test(ua)) {
    device = "API Client";
  }

  let os = "Unknown OS";
  if (/windows nt 10/i.test(ua)) os = "Windows";
  else if (/windows/i.test(ua)) os = "Windows";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/linux/i.test(ua)) os = "Linux";

  let browser = "Unknown Browser";
  if (/edg\//i.test(ua)) browser = "Microsoft Edge";
  else if (/opr\/|opera/i.test(ua)) browser = "Opera";
  else if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) browser = "Google Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Mozilla Firefox";
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = "Safari";
  else if (/postman/i.test(ua)) browser = "Postman";
  else if (/curl/i.test(ua)) browser = "cURL";

  return { ipAddress, userAgent, device, browser, os };
};

const safeRedisSet = async (key, value, ttlSeconds) => {
  try {
    if (redis.status !== "ready") return;
    if (ttlSeconds > 0) {
      await redis.set(key, value, "EX", ttlSeconds);
    }
  } catch {
    // Non-fatal: DB remains source of truth if Redis is unavailable
  }
};

const safeRedisGet = async (key) => {
  try {
    if (redis.status !== "ready") return null;
    return await redis.get(key);
  } catch {
    return null;
  }
};

const touchSessionLastActive = async (sessionId) => {
  try {
    if (redis.status === "ready") {
      const touchKey = `${SESSION_TOUCH_PREFIX}${sessionId}`;
      const alreadyTouched = await redis.get(touchKey);
      if (alreadyTouched) return;
      await redis.set(touchKey, "1", "EX", SESSION_TOUCH_INTERVAL_SEC);
    }
    await prisma.userSession.updateMany({
      where: { id: sessionId, isActive: true },
      data: { lastActiveAt: new Date() },
    });
  } catch {
    // Non-fatal background activity touch
  }
};

export const createStaffSession = async ({ staffId, hotelId, meta = {}, expiresAt }) => {
  const session = await prisma.userSession.create({
    data: {
      staffId,
      hotelId,
      device: meta.device || null,
      browser: meta.browser || null,
      os: meta.os || null,
      ipAddress: meta.ipAddress || null,
      userAgent: meta.userAgent || null,
      expiresAt,
    },
  });

  const ttlSeconds = Math.max(60, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  await safeRedisSet(`${SESSION_KEY_PREFIX}${session.id}`, "1", ttlSeconds);

  return session;
};

export const isStaffSessionActive = async (sessionId) => {
  if (!sessionId) return false;

  const cached = await safeRedisGet(`${SESSION_KEY_PREFIX}${sessionId}`);
  if (cached === "revoked") return false;
  if (cached === "1") {
    void touchSessionLastActive(sessionId);
    return true;
  }

  const session = await prisma.userSession.findFirst({
    where: {
      id: sessionId,
      isActive: true,
      expiresAt: { gt: new Date() },
    },
    select: { id: true, expiresAt: true },
  });

  if (!session) {
    await safeRedisSet(`${SESSION_KEY_PREFIX}${sessionId}`, "revoked", 60);
    return false;
  }

  const ttlSeconds = Math.max(60, Math.floor((session.expiresAt.getTime() - Date.now()) / 1000));
  await safeRedisSet(`${SESSION_KEY_PREFIX}${session.id}`, "1", ttlSeconds);
  void touchSessionLastActive(session.id);
  return true;
};

export const revokeSessionById = async (sessionId, reason = "user_logout") => {
  if (!sessionId) return;
  await prisma.userSession.updateMany({
    where: { id: sessionId, isActive: true },
    data: {
      isActive: false,
      revokedAt: new Date(),
      revokedReason: reason,
    },
  });
  await safeRedisSet(`${SESSION_KEY_PREFIX}${sessionId}`, "revoked", REVOKED_CACHE_TTL_SEC);
};

export const revokeAllStaffSessions = async (
  staffId,
  { exceptSessionId = null, reason = "security" } = {}
) => {
  if (!staffId) return 0;
  const activeSessions = await prisma.userSession.findMany({
    where: {
      staffId,
      isActive: true,
      ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
    },
    select: { id: true },
  });

  if (activeSessions.length === 0) return 0;

  const ids = activeSessions.map((s) => s.id);
  await prisma.userSession.updateMany({
    where: { id: { in: ids } },
    data: {
      isActive: false,
      revokedAt: new Date(),
      revokedReason: reason,
    },
  });

  await Promise.all(
    ids.map((id) => safeRedisSet(`${SESSION_KEY_PREFIX}${id}`, "revoked", REVOKED_CACHE_TTL_SEC))
  );

  return ids.length;
};

export const recordLoginHistory = async ({
  hotelId = null,
  staffId = null,
  identifier,
  status,
  failureReason = null,
  meta = {},
}) => {
  try {
    await prisma.loginHistory.create({
      data: {
        hotelId,
        staffId,
        identifier: String(identifier || "").trim() || "unknown",
        status,
        failureReason,
        device: meta.device || null,
        browser: meta.browser || null,
        os: meta.os || null,
        ipAddress: meta.ipAddress || null,
        userAgent: meta.userAgent || null,
      },
    });
  } catch (err) {
    console.error("[LoginHistory] Failed to record:", err.message);
  }
};
