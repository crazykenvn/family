import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../config/.env') });

const config = {
  port: process.env.PORT || 4000,
  dbUrl: process.env.DB_URL || 'mysql://root:password@localhost:3306/family_tree',
  jwtSecret: process.env.JWT_SECRET || 'replace-this-secret',
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '1h',
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL || '7d',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  redisDisabled: process.env.REDIS_DISABLED === 'true',
  dbSync: process.env.DB_SYNC === 'true',
  corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 900000), // default 15m
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 100),
  cacheTtlSeconds: Number(process.env.CACHE_TTL_SECONDS || 60),
  emailDisabled: process.env.EMAIL_DISABLED === 'true',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpSecure: process.env.SMTP_SECURE === 'true',
  emailFrom: process.env.EMAIL_FROM || 'no-reply@family.local',
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:3000'
};

export default config;
