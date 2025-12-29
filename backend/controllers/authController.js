import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import User from '../models/userModel.js';
import { issueAccessToken, issueRefreshToken, verifyToken } from '../services/jwtService.js';
import { serializeUser } from '../utils/serialize.js';
import redis from '../config/redis.js';
import crypto from 'crypto';
import { blacklistToken } from '../services/tokenBlacklistService.js';
import { sendPasswordResetEmail, sendVerificationEmail } from '../services/emailService.js';
import { isRefreshSessionValid, revokeRefreshSession, storeRefreshSession } from '../services/refreshTokenService.js';
import { sendError } from '../utils/response.js';

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

export const register = async (req, res) => {
  const username = String(req.body.username || '').trim();
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || '');
  const fullName = String(req.body.full_name ?? req.body.fullName ?? '').trim();
  const avatarUrl = req.body.avatar_url ?? req.body.avatarUrl ?? null;

  if (!username || !email || !password || !fullName) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required fields: username, email, password, full_name');
  }

  const existing = await User.findOne({
    where: {
      [Op.or]: [{ email }, { username }]
    }
  });

  if (existing) {
    return sendError(res, 409, 'CONFLICT', 'Email or username already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    username,
    email,
    password: passwordHash,
    fullName,
    avatarUrl
  });

  const accessToken = issueAccessToken(user);
  const refreshToken = issueRefreshToken(user);

  try {
    const payload = verifyToken(refreshToken);
    await storeRefreshSession(payload.jti, user.id, payload.exp);
  } catch {
    // ignore
  }

  return res.status(201).json({
    message: 'Register success',
    access_token: accessToken,
    refresh_token: refreshToken,
    user: serializeUser(user)
  });
};

export const login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || '');

  if (!email || !password) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required fields: email, password');
  }

  const user = await User.findOne({ where: { email } });
  if (!user) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  const accessToken = issueAccessToken(user);
  const refreshToken = issueRefreshToken(user);

  try {
    const payload = verifyToken(refreshToken);
    await storeRefreshSession(payload.jti, user.id, payload.exp);
  } catch {
    // ignore
  }

  return res.json({ access_token: accessToken, refresh_token: refreshToken, user: serializeUser(user) });
};

export const logout = async (req, res) => {
  const token = req.token;
  if (token) {
    await blacklistToken(token, req.user);
  }

  const refreshToken = req.body?.refresh_token ?? req.body?.refreshToken;
  if (refreshToken) {
    try {
      const payload = verifyToken(refreshToken);
      if (payload?.jti) {
        await revokeRefreshSession(payload.jti);
      }
    } catch {
      // ignore
    }
  }
  return res.json({ message: 'Logout success' });
};

export const refreshToken = async (req, res) => {
  const token = String(req.body.refresh_token ?? req.body.refreshToken ?? '').trim();
  if (!token) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing refresh_token');
  }

  let payload;
  try {
    payload = verifyToken(token);
    if (payload.type !== 'refresh') {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid token type');
    }
  } catch {
    return sendError(res, 401, 'UNAUTHORIZED', 'Invalid or expired refresh token');
  }

  const valid = await isRefreshSessionValid(payload.jti);
  if (!valid) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Refresh token revoked');
  }

  const user = await User.findByPk(payload.id);
  if (!user) {
    return sendError(res, 404, 'NOT_FOUND', 'User not found');
  }

  await revokeRefreshSession(payload.jti);

  const newAccess = issueAccessToken(user);
  const newRefresh = issueRefreshToken(user);
  try {
    const newPayload = verifyToken(newRefresh);
    await storeRefreshSession(newPayload.jti, user.id, newPayload.exp);
  } catch {
    // ignore
  }

  return res.json({
    access_token: newAccess,
    refresh_token: newRefresh,
    user: serializeUser(user)
  });
};

export const forgotPassword = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!email) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required field: email');
  }

  const user = await User.findOne({ where: { email } });
  // Always return success to avoid account enumeration.
  if (!user) {
    return res.json({ message: 'If the email exists, a reset link was sent' });
  }

  const token = crypto.randomUUID();
  const key = `pwdreset:${token}`;
  const ttlSeconds = 30 * 60;

  try {
    await redis.set(key, user.id, 'EX', ttlSeconds);
  } catch {
    return sendError(res, 503, 'SERVICE_UNAVAILABLE', 'Password reset temporarily unavailable');
  }

  await sendPasswordResetEmail(user, token);

  return res.json({ message: 'If the email exists, a reset link was sent' });
};

export const resetPassword = async (req, res) => {
  const token = String(req.body.token || '').trim();
  const newPassword = String(req.body.new_password ?? req.body.newPassword ?? '');

  if (!token || !newPassword) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required fields: token, new_password');
  }

  if (newPassword.length < 6) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'new_password must be at least 6 characters');
  }

  const key = `pwdreset:${token}`;
  let userId;
  try {
    userId = await redis.get(key);
  } catch {
    return sendError(res, 503, 'SERVICE_UNAVAILABLE', 'Password reset temporarily unavailable');
  }

  if (!userId) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid or expired reset token');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await User.update({ password: passwordHash }, { where: { id: userId } });

  try {
    await redis.del(key);
  } catch {
    // ignore
  }

  return res.json({ message: 'Password reset success' });
};

export const requestEmailVerification = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const user = await User.findByPk(userId);
  if (!user) {
    return sendError(res, 404, 'NOT_FOUND', 'User not found');
  }

  if (user.emailVerifiedAt) {
    return res.json({ message: 'Email already verified' });
  }

  const token = crypto.randomUUID();
  const key = `emailverify:${token}`;
  const ttlSeconds = 24 * 60 * 60;

  try {
    await redis.set(key, user.id, 'EX', ttlSeconds);
  } catch {
    return sendError(res, 503, 'SERVICE_UNAVAILABLE', 'Email verification temporarily unavailable');
  }

  await sendVerificationEmail(user, token);
  return res.json({ message: 'Verification email sent' });
};

export const confirmEmailVerification = async (req, res) => {
  const token = String(req.body.token || '').trim();
  if (!token) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required field: token');
  }

  const key = `emailverify:${token}`;
  let userId;
  try {
    userId = await redis.get(key);
  } catch {
    return sendError(res, 503, 'SERVICE_UNAVAILABLE', 'Email verification temporarily unavailable');
  }

  if (!userId) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid or expired verification token');
  }

  await User.update({ emailVerifiedAt: new Date() }, { where: { id: userId } });

  try {
    await redis.del(key);
  } catch {
    // ignore
  }

  return res.json({ message: 'Email verified' });
};
