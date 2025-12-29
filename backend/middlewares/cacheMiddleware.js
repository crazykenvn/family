import crypto from 'crypto';
import config from '../config/config.js';
import redis from '../config/redis.js';

const defaultTtl = Number(config.cacheTtlSeconds || 60);

const hashKey = (value) => crypto.createHash('sha256').update(value).digest('hex');

const getCacheKey = (req, prefix) => {
  const userPart = req.user?.id ? `u:${req.user.id}` : 'u:anon';
  const raw = `${req.method}:${req.originalUrl}:${userPart}`;
  return `${prefix}:${hashKey(raw)}`;
};

export const cacheResponse = (options = {}) => async (req, res, next) => {
  const ttl = options.ttl ?? defaultTtl;
  const prefix = options.prefix || 'cache';
  const key = getCacheKey(req, prefix);

  try {
    const cached = await redis.get(key);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(JSON.parse(cached));
    }
  } catch {
    // ignore cache errors
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 200 && res.statusCode < 300 && body) {
      try {
        redis.set(key, JSON.stringify(body), 'EX', ttl);
      } catch {
        // ignore cache errors
      }
    }
    res.setHeader('X-Cache', 'MISS');
    return originalJson(body);
  };

  return next();
};
