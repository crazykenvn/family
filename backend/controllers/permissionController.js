import Permission from '../models/permissionModel.js';
import { serializePermission } from '../utils/serialize.js';
import { sendError } from '../utils/response.js';

export const grantPermission = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const userId = req.body.user_id ?? req.body.userId;
  const familyId = req.body.family_id ?? req.body.familyId;
  const permission = req.body.permission;

  if (!userId || !familyId || !permission) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required fields: user_id, family_id, permission');
  }

  // Route already enforces admin permission on this family via middleware.

  const existing = await Permission.findOne({ where: { userId, familyId } });
  if (existing) {
    await Permission.update({ permission }, { where: { id: existing.id } });
    const updated = await Permission.findByPk(existing.id);
    return res.json({ message: 'Grant permission success', permission: serializePermission(updated) });
  }

  const created = await Permission.create({ userId, familyId, permission });
  return res.status(201).json({ message: 'Grant permission success', permission: serializePermission(created) });
};

export const listPermissions = async (req, res) => {
  const actorId = req.user?.id;
  const userId = req.params.userId;

  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  if (actorId !== userId) {
    return sendError(res, 403, 'FORBIDDEN', 'Forbidden: can only view your own permissions');
  }

  const permissions = await Permission.findAll({ where: { userId } });
  return res.json({ permissions: permissions.map(serializePermission) });
};
