import redis from '../config/redis.js';

const nowSeconds = () => Math.floor(Date.now() / 1000);

export const storeRefreshSession = async (jti, userId, exp) => {
  if (!redis) return;
  const ttl = Math.max(0, exp - nowSeconds());
  if (ttl <= 0) return;
  try {
    await redis.set(`refresh:${jti}`, userId, 'EX', ttl);
  } catch {
    // ignore Redis failure
  }
};

export const revokeRefreshSession = async (jti) => {
  if (!redis) return;
  try {
    await redis.del(`refresh:${jti}`);
  } catch {
    // ignore
  }
};

export const isRefreshSessionValid = async (jti) => {
  if (!redis) return false;
  try {
    const userId = await redis.get(`refresh:${jti}`);
    return Boolean(userId);
  } catch {
    return false;
  }
};
