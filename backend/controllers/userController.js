import bcrypt from 'bcryptjs';
import User from '../models/userModel.js';
import Permission from '../models/permissionModel.js';
import Family from '../models/familyModel.js';
import Member from '../models/memberModel.js';
import { serializeUser } from '../utils/serialize.js';
import { sendError } from '../utils/response.js';

export const updateProfile = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const updates = {};

  if (req.body.full_name !== undefined || req.body.fullName !== undefined) {
    const fullName = String(req.body.full_name ?? req.body.fullName ?? '').trim();
    if (!fullName) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'full_name cannot be empty');
    }
    updates.fullName = fullName;
  }

  if (req.body.avatar_url !== undefined || req.body.avatarUrl !== undefined) {
    updates.avatarUrl = req.body.avatar_url ?? req.body.avatarUrl ?? null;
  }

  if (req.body.password !== undefined) {
    const password = String(req.body.password || '');
    if (password.length < 6) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'password must be at least 6 characters');
    }
    updates.password = await bcrypt.hash(password, 10);
  }

  if (!Object.keys(updates).length) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'No fields to update');
  }

  await User.update(updates, { where: { id: userId } });
  const user = await User.findByPk(userId);
  return res.json({ message: 'Update success', user: serializeUser(user) });
};

export const deleteAccount = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const families = await Family.findAll({ where: { userId }, attributes: ['id'] });
  const familyIds = families.map((family) => family.id);

  if (familyIds.length) {
    await Member.destroy({ where: { familyId: familyIds } });
    await Permission.destroy({ where: { familyId: familyIds } });
    await Family.destroy({ where: { id: familyIds } });
  }

  await Permission.destroy({ where: { userId } });
  await User.destroy({ where: { id: userId } });

  return res.json({ message: 'Delete account success' });
};
