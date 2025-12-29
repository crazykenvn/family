import { verifyToken } from '../config/jwt.js';
import { isTokenBlacklisted } from '../services/tokenBlacklistService.js';
import { sendError } from '../utils/response.js';

const authMiddleware = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Authorization header missing');
  }

  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : header.trim();
  try {
    const payload = verifyToken(token);
    const blacklisted = await isTokenBlacklisted(token, payload);
    if (blacklisted) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Token revoked');
    }

    req.user = payload;
    req.token = token;
    return next();
  } catch (err) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Invalid or expired token');
  }
};

export default authMiddleware;
