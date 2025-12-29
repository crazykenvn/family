import Family from '../models/familyModel.js';
import Member from '../models/memberModel.js';
import Permission from '../models/permissionModel.js';
import { sendError } from '../utils/response.js';

const PERMISSION_RANK = {
  view: 1,
  edit: 2,
  admin: 3
};

const toRank = (permission) => PERMISSION_RANK[permission] || 0;

const normalizeRequired = (required) => {
  const normalized = String(required || '').trim().toLowerCase();
  if (!PERMISSION_RANK[normalized]) {
    throw new Error(`Invalid required permission: ${required}`);
  }
  return normalized;
};

const resolveUserFamilyRank = async ({ userId, family }) => {
  if (!userId || !family) return { rank: 0, permission: null };
  if (family.userId === userId) return { rank: PERMISSION_RANK.admin, permission: 'admin' };

  const permission = await Permission.findOne({ where: { userId, familyId: family.id } });
  const value = permission?.permission || null;
  return { rank: toRank(value), permission: value };
};

const resolveFamilyId = (req, options) => {
  const mode = options?.source || 'any'; // params | body | any
  const paramName = options?.paramName || 'id';

  if (mode === 'params') return req.params?.[paramName];
  if (mode === 'body') return req.body?.family_id ?? req.body?.familyId;

  return req.params?.[paramName] ?? req.body?.family_id ?? req.body?.familyId;
};

export const requireFamilyPermission =
  (required, options = {}) =>
  async (req, res, next) => {
    const requiredPermission = normalizeRequired(required);
    const userId = req.user?.id;

    if (!userId) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
    }

    const familyId = resolveFamilyId(req, options);
    if (!familyId) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Missing family_id');
    }

    const family = await Family.findByPk(familyId);
    if (!family) {
      return sendError(res, 404, 'NOT_FOUND', 'Family not found');
    }

    const { rank, permission } = await resolveUserFamilyRank({ userId, family });
    if (rank < toRank(requiredPermission)) {
      return sendError(res, 403, 'FORBIDDEN', `Forbidden: requires ${requiredPermission} permission`);
    }

    req.family = family;
    req.familyPermission = permission || (family.userId === userId ? 'admin' : null);

    return next();
  };

export const requireMemberPermission =
  (required, options = {}) =>
  async (req, res, next) => {
    const requiredPermission = normalizeRequired(required);
    const userId = req.user?.id;

    if (!userId) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
    }

    const memberId = req.params?.[options.memberIdParam || 'id'];
    if (!memberId) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Missing member id');
    }

    const member = await Member.findByPk(memberId);
    if (!member) {
      return sendError(res, 404, 'NOT_FOUND', 'Member not found');
    }

    const family = await Family.findByPk(member.familyId);
    if (!family) {
      return sendError(res, 404, 'NOT_FOUND', 'Family not found');
    }

    const { rank, permission } = await resolveUserFamilyRank({ userId, family });
    if (rank < toRank(requiredPermission)) {
      return sendError(res, 403, 'FORBIDDEN', `Forbidden: requires ${requiredPermission} permission`);
    }

    req.family = family;
    req.familyPermission = permission || (family.userId === userId ? 'admin' : null);
    req.member = member;

    return next();
  };

// Backward-compatible default export (treat as family permission middleware)
const permissionMiddleware = (required = 'view', options = {}) =>
  requireFamilyPermission(required, options);

export default permissionMiddleware;
