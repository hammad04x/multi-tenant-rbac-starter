import crypto from "crypto";
import { ensureRedisReady } from "../../config/redis.js";

const BLOOM_KEY = "bloom:hotel_slugs";
const BLOOM_READY_KEY = "bloom:hotel_slugs:ready";
const SLUG_SET_KEY = "hotel:slugs:set";

// 1,048,576 bits (~128 KB) with 7 hash functions (<0.01% FP rate for thousands of slugs)
const BLOOM_BITS = 1048576;
const BLOOM_HASHES = 7;

let memoryWarmed = false;

const getBitOffsets = (value) => {
  const digest = crypto.createHash("sha256").update(value).digest();
  const h1 = digest.readUInt32BE(0);
  const h2 = digest.readUInt32BE(4) || 1;
  const offsets = [];
  for (let i = 0; i < BLOOM_HASHES; i += 1) {
    offsets.push((h1 + i * h2) % BLOOM_BITS);
  }
  return offsets;
};

/**
 * Warms the Redis Bloom Filter and slug set from PostgreSQL once if empty.
 */
export const ensureSlugBloomWarm = async (prisma) => {
  const redis = await ensureRedisReady();
  if (memoryWarmed) {
    const ready = await redis.get(BLOOM_READY_KEY);
    if (ready === "1") return;
  }

  const ready = await redis.get(BLOOM_READY_KEY);
  if (ready === "1") {
    memoryWarmed = true;
    return;
  }

  const hotels = await prisma.hotel.findMany({
    select: { slug: true },
  });

  const pipeline = redis.pipeline();
  for (const h of hotels) {
    const slug = (h.slug || "").trim().toLowerCase();
    if (!slug) continue;
    for (const bit of getBitOffsets(slug)) {
      pipeline.setbit(BLOOM_KEY, bit, 1);
    }
    pipeline.sadd(SLUG_SET_KEY, slug);
  }
  pipeline.set(BLOOM_READY_KEY, "1");
  await pipeline.exec();
  memoryWarmed = true;
};

/**
 * Adds a newly registered hotel slug into the Redis Bloom Filter and set.
 */
export const addSlugToBloom = async (slug) => {
  const clean = (slug || "").trim().toLowerCase();
  if (!clean) return;
  const redis = await ensureRedisReady();
  const pipeline = redis.pipeline();
  for (const bit of getBitOffsets(clean)) {
    pipeline.setbit(BLOOM_KEY, bit, 1);
  }
  pipeline.sadd(SLUG_SET_KEY, clean);
  await pipeline.exec();
};

/**
 * Checks slug availability using the Redis Bloom Filter first:
 * - If any Bloom bit is 0 -> definitely available (no DB query needed).
 * - If all Bloom bits are 1 -> confirms against Redis Set / PostgreSQL to rule out false positives.
 */
export const checkSlugWithBloom = async (slug, prisma) => {
  const clean = (slug || "").trim().toLowerCase();
  if (!clean) return { slug: clean, available: false };

  const redis = await ensureRedisReady();
  await ensureSlugBloomWarm(prisma);

  const offsets = getBitOffsets(clean);
  const pipeline = redis.pipeline();
  for (const bit of offsets) {
    pipeline.getbit(BLOOM_KEY, bit);
  }
  const results = await pipeline.exec();
  const possiblyPresent = results.every(([, val]) => val === 1);

  if (!possiblyPresent) {
    return { slug: clean, available: true };
  }

  // Bloom returned positive -> verify exact membership in Redis Set then DB
  const inSet = await redis.sismember(SLUG_SET_KEY, clean);
  if (inSet === 1) {
    return { slug: clean, available: false };
  }

  const existing = await prisma.hotel.findUnique({
    where: { slug: clean },
    select: { id: true },
  });

  if (existing) {
    await addSlugToBloom(clean);
    return { slug: clean, available: false };
  }

  return { slug: clean, available: true };
};
