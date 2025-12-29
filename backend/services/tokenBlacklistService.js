import crypto from 'crypto';
import redis from '../config/redis.js';

const nowSeconds = () => Math.floor(Date.now() / 1000);

const tokenHash = (token) => crypto.createHash('sha256').update(token).digest('hex');

const ttlFromPayload = (payload) => {
  const exp = payload?.exp;
  if (typeof exp !== 'number') return 60 * 60;
  return Math.max(0, exp - nowSeconds());
};

const safeRedisGet = async (key) => {
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
};

const safeRedisSetEx = async (key, value, ttlSeconds) => {
  try {
    await redis.set(key, value, 'EX', ttlSeconds);
    return true;
  } catch {
    return false;
  }
};

export const blacklistToken = async (token, payload) => {
  if (!token) return { ok: false, reason: 'missing token' };

  const ttl = ttlFromPayload(payload);
  if (ttl <= 0) return { ok: true, ttl: 0 };

  const hashKey = `bl:tok:${tokenHash(token)}`;
  await safeRedisSetEx(hashKey, '1', ttl);

  const jti = payload?.jti;
  if (jti) {
    const jtiKey = `bl:jti:${jti}`;
    await safeRedisSetEx(jtiKey, '1', ttl);
  }

  return { ok: true, ttl };
};

export const isTokenBlacklisted = async (token, payload) => {
  if (!token) return false;

  const hashKey = `bl:tok:${tokenHash(token)}`;
  const hashHit = await safeRedisGet(hashKey);
  if (hashHit) return true;

  const jti = payload?.jti;
  if (!jti) return false;
  const jtiKey = `bl:jti:${jti}`;
  const jtiHit = await safeRedisGet(jtiKey);
  return Boolean(jtiHit);
};

