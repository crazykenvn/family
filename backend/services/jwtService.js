import { signToken, verifyToken } from '../config/jwt.js';
import crypto from 'crypto';
import config from '../config/config.js';

export const issueAccessToken = (user, overrides = {}) =>
  signToken(
    { id: user.id, email: user.email, username: user.username, jti: crypto.randomUUID(), type: 'access' },
    { expiresIn: config.accessTokenTtl, ...overrides }
  );

export const issueRefreshToken = (user, overrides = {}) =>
  signToken(
    { id: user.id, email: user.email, username: user.username, jti: crypto.randomUUID(), type: 'refresh' },
    { expiresIn: config.refreshTokenTtl, ...overrides }
  );

export { verifyToken };
