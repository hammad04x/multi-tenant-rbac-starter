import crypto from "crypto";
import { BadRequestError, TooManyRequestsError } from "./CustomError.js";
import { ensureRedisReady } from "../../config/redis.js";

export const OTP_EXPIRY_MINUTES = 10;
export const OTP_EXPIRY_SECONDS = OTP_EXPIRY_MINUTES * 60;
export const OTP_COOLDOWN_SECONDS = 60;
export const MAX_PASSWORD_ATTEMPTS = 5;

const activeOtpKey = (staffId, type) => `otp:active:${staffId}:${type}`;
const cooldownKey = (staffId, type) => `otp:cooldown:${staffId}:${type}`;
const verifiedTokenKey = (verificationId) => `otp:verified:${verificationId}`;

export const hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");

export const verifyOtpHashMatches = (otp, storedHashHex) => {
  const incomingHash = Buffer.from(hashOtp(otp), "hex");
  const storedHash = Buffer.from(storedHashHex, "hex");
  return (
    incomingHash.length === storedHash.length &&
    crypto.timingSafeEqual(incomingHash, storedHash)
  );
};

/**
 * Enforces a 60-second cooldown in Redis and stores the hashed OTP with a 10-minute TTL
 * so Redis automatically wipes out expired OTPs.
 */
export const createOtpWithCooldown = async ({ staffId, type, target }) => {
  const redis = await ensureRedisReady();
  const cdKey = cooldownKey(staffId, type);

  const remainingCooldown = await redis.ttl(cdKey);
  if (remainingCooldown > 0) {
    throw new TooManyRequestsError(
      `Please wait ${remainingCooldown}s before requesting another OTP`
    );
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const id = crypto.randomUUID();
  const payload = JSON.stringify({
    id,
    target,
    otpHash: hashOtp(otp),
    createdAt: Date.now(),
  });

  await redis
    .multi()
    .set(activeOtpKey(staffId, type), payload, "EX", OTP_EXPIRY_SECONDS)
    .set(cdKey, "1", "EX", OTP_COOLDOWN_SECONDS)
    .exec();

  return { otp, id };
};

/**
 * Verifies an active OTP in Redis and deletes it immediately (single-use).
 */
export const verifyAndConsumeOtp = async ({
  staffId,
  type,
  otp,
  expectedTarget,
  errorMessage = "Invalid or expired verification code",
}) => {
  const redis = await ensureRedisReady();
  const key = activeOtpKey(staffId, type);
  const raw = await redis.get(key);
  if (!raw) {
    throw new BadRequestError(errorMessage);
  }

  const parsed = JSON.parse(raw);
  if (expectedTarget && parsed.target !== expectedTarget) {
    throw new BadRequestError(errorMessage);
  }

  if (!verifyOtpHashMatches(otp, parsed.otpHash)) {
    throw new BadRequestError(errorMessage);
  }

  await redis.del(key);
  return { id: parsed.id, target: parsed.target };
};

/**
 * Verifies an active OTP and stores a short-lived verified token in Redis
 * for deferred multi-step flows (e.g. Save Changes / Reset Password).
 */
export const verifyOtpAndIssueToken = async ({
  staffId,
  type,
  otp,
  expectedTarget,
  errorMessage = "Invalid or expired verification code",
}) => {
  const { target } = await verifyAndConsumeOtp({
    staffId,
    type,
    otp,
    expectedTarget,
    errorMessage,
  });

  const redis = await ensureRedisReady();
  const verificationId = crypto.randomUUID();
  await redis.set(
    verifiedTokenKey(verificationId),
    JSON.stringify({ staffId, type, target }),
    "EX",
    OTP_EXPIRY_SECONDS
  );

  return { verificationId, target };
};

/**
 * Validates and consumes a verified token from Redis (atomic single-use).
 */
export const consumeVerifiedToken = async ({
  verificationId,
  staffId,
  type,
  expectedTarget,
  errorMessage = "Invalid or expired verification code",
}) => {
  if (!verificationId) {
    throw new BadRequestError(errorMessage);
  }

  const redis = await ensureRedisReady();
  const key = verifiedTokenKey(verificationId);
  const raw = await redis.get(key);
  if (!raw) {
    throw new BadRequestError(errorMessage);
  }

  const parsed = JSON.parse(raw);
  if (
    parsed.staffId !== staffId ||
    parsed.type !== type ||
    (expectedTarget && parsed.target !== expectedTarget)
  ) {
    throw new BadRequestError(errorMessage);
  }

  await redis.del(key);
  return parsed;
};

/**
 * Checks whether a verified token is currently valid without consuming it.
 */
export const assertVerifiedTokenExists = async ({
  verificationId,
  staffId,
  type,
  errorMessage = "Invalid or expired verification code",
}) => {
  if (!verificationId) {
    throw new BadRequestError(errorMessage);
  }

  const redis = await ensureRedisReady();
  const raw = await redis.get(verifiedTokenKey(verificationId));
  if (!raw) {
    throw new BadRequestError(errorMessage);
  }

  const parsed = JSON.parse(raw);
  if (parsed.staffId !== staffId || parsed.type !== type) {
    throw new BadRequestError(errorMessage);
  }

  return parsed;
};
