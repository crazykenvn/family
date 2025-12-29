import Redis from 'ioredis';
import config from './config.js';

let redis = null;

if (!config.redisDisabled) {
  redis = new Redis(config.redisUrl, {
    lazyConnect: true,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    connectTimeout: 1000
  });

  let lastRedisErrorAt = 0;
  redis.on('error', (err) => {
    const now = Date.now();
    if (now - lastRedisErrorAt > 30_000) {
      lastRedisErrorAt = now;
      console.warn('Redis error:', err?.message || err);
    }
  });
} else {
  // Minimal in-memory mock for dev without Redis.
  const store = new Map();
  redis = {
    async get(key) {
      return store.get(key) || null;
    },
    async set(key, value, mode, ttl) {
      store.set(key, value);
      if (mode === 'EX' && ttl) {
        setTimeout(() => store.delete(key), ttl * 1000);
      }
    },
    async del(key) {
      store.delete(key);
    },
    status: 'mock'
  };
}

export default redis;
