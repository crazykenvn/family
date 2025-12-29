import { Op } from 'sequelize';
import Family from '../models/familyModel.js';
import FamilyConnection from '../models/connectionModel.js';
import FamilyCaseFamily from '../models/familyCaseFamilyModel.js';
import Permission from '../models/permissionModel.js';
import { mergeFamilyCasesForFamilies } from '../services/familyCaseService.js';
import { serializeFamily } from '../utils/serialize.js';
import { sendError } from '../utils/response.js';

const normalizeRelationship = (value) => String(value || '').trim().toLowerCase();

const serializeConnection = (conn) => {
  const data = conn?.get ? conn.get({ plain: true }) : conn;
  return {
    id: data.id,
    family_id_1: data.familyId1,
    family_id_2: data.familyId2,
    relationship: data.relationship,
    status: data.status,
    requested_by_user_id: data.requestedByUserId,
    requested_by_family_id: data.requestedByFamilyId,
    target_family_id: data.targetFamilyId,
    responded_at: data.respondedAt,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};

const canonicalizePair = (a, b) => (String(a) < String(b) ? [a, b] : [b, a]);

const isFamilyAdmin = async (userId, familyId) => {
  const family = await Family.findByPk(familyId);
  if (!family) return { ok: false, status: 404, message: 'Family not found' };
  if (family.userId === userId) return { ok: true, family };

  const permission = await Permission.findOne({ where: { userId, familyId } });
  if (permission?.permission === 'admin') return { ok: true, family };

  return { ok: false, status: 403, message: 'Forbidden: requires admin permission' };
};

const getAccessibleFamilyIds = async (userId) => {
  const [owned, perms] = await Promise.all([
    Family.findAll({ where: { userId }, attributes: ['id'] }),
    Permission.findAll({ where: { userId }, attributes: ['familyId'] })
  ]);

  return Array.from(new Set([...owned.map((f) => f.id), ...perms.map((p) => p.familyId)]));
};

export const createConnection = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const fromFamilyId = req.body.from_family_id ?? req.body.fromFamilyId ?? req.body.family_id_1 ?? req.body.familyId1;
  const toFamilyId = req.body.to_family_id ?? req.body.toFamilyId ?? req.body.family_id_2 ?? req.body.familyId2;
  const relationship = normalizeRelationship(req.body.relationship);

  if (!fromFamilyId || !toFamilyId || !relationship) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      'Missing required fields: from_family_id, to_family_id, relationship'
    );
  }

  if (fromFamilyId === toFamilyId) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'from_family_id and to_family_id must be different');
  }

  if (!['spouse', 'sibling'].includes(relationship)) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'relationship must be one of: spouse, sibling');
  }

  const fromAdmin = await isFamilyAdmin(actorId, fromFamilyId);
  if (!fromAdmin.ok) {
    return sendError(res, fromAdmin.status, fromAdmin.status === 403 ? 'FORBIDDEN' : 'NOT_FOUND', fromAdmin.message);
  }

  const toFamily = await Family.findByPk(toFamilyId);
  if (!toFamily) {
    return sendError(res, 404, 'NOT_FOUND', 'Target family not found');
  }

  const [familyId1, familyId2] = canonicalizePair(fromFamilyId, toFamilyId);

  const existing = await FamilyConnection.findOne({ where: { familyId1, familyId2 } });
  if (existing) {
    if (existing.status === 'accepted') {
      return sendError(res, 409, 'CONFLICT', 'Already connected', { connection: serializeConnection(existing) });
    }

    if (existing.status === 'pending') {
      return sendError(res, 409, 'CONFLICT', 'Request already pending', {
        connection: serializeConnection(existing)
      });
    }

    await FamilyConnection.update(
      {
        relationship,
        status: 'pending',
        requestedByUserId: actorId,
        requestedByFamilyId: fromFamilyId,
        targetFamilyId: toFamilyId,
        respondedAt: null
      },
      { where: { id: existing.id } }
    );

    const updated = await FamilyConnection.findByPk(existing.id);
    return res.json({ message: 'Request sent', connection: serializeConnection(updated) });
  }

  const created = await FamilyConnection.create({
    familyId1,
    familyId2,
    relationship,
    status: 'pending',
    requestedByUserId: actorId,
    requestedByFamilyId: fromFamilyId,
    targetFamilyId: toFamilyId
  });

  return res.status(201).json({ message: 'Request sent', connection: serializeConnection(created) });
};

export const listIncomingRequests = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const [owned, adminPerms] = await Promise.all([
    Family.findAll({ where: { userId: actorId }, attributes: ['id'] }),
    Permission.findAll({ where: { userId: actorId, permission: 'admin' }, attributes: ['familyId'] })
  ]);

  const adminFamilyIds = Array.from(new Set([...owned.map((f) => f.id), ...adminPerms.map((p) => p.familyId)]));
  if (adminFamilyIds.length === 0) {
    return res.json({ requests: [] });
  }

  const requests = await FamilyConnection.findAll({
    where: { status: 'pending', targetFamilyId: adminFamilyIds },
    order: [['createdAt', 'DESC']]
  });

  return res.json({ requests: requests.map(serializeConnection) });
};

export const listOutgoingRequests = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const requests = await FamilyConnection.findAll({
    where: { status: 'pending', requestedByUserId: actorId },
    order: [['createdAt', 'DESC']]
  });

  return res.json({ requests: requests.map(serializeConnection) });
};

export const acceptRequest = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const id = req.params.id;
  const connection = await FamilyConnection.findByPk(id);
  if (!connection) {
    return sendError(res, 404, 'NOT_FOUND', 'Connection request not found');
  }

  if (connection.status !== 'pending') {
    return sendError(res, 409, 'CONFLICT', `Cannot accept request in status: ${connection.status}`);
  }

  const admin = await isFamilyAdmin(actorId, connection.targetFamilyId);
  if (!admin.ok) {
    return sendError(res, admin.status, admin.status === 403 ? 'FORBIDDEN' : 'NOT_FOUND', admin.message);
  }

  await FamilyConnection.update(
    { status: 'accepted', respondedAt: new Date() },
    { where: { id: connection.id } }
  );

  const caseId = await mergeFamilyCasesForFamilies(connection.familyId1, connection.familyId2);
  const updated = await FamilyConnection.findByPk(connection.id);

  return res.json({ message: 'Accepted', connection: serializeConnection(updated), case_id: caseId });
};

export const rejectRequest = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const id = req.params.id;
  const connection = await FamilyConnection.findByPk(id);
  if (!connection) {
    return sendError(res, 404, 'NOT_FOUND', 'Connection request not found');
  }

  if (connection.status !== 'pending') {
    return sendError(res, 409, 'CONFLICT', `Cannot reject request in status: ${connection.status}`);
  }

  const admin = await isFamilyAdmin(actorId, connection.targetFamilyId);
  if (!admin.ok) {
    return sendError(res, admin.status, admin.status === 403 ? 'FORBIDDEN' : 'NOT_FOUND', admin.message);
  }

  await FamilyConnection.update({ status: 'rejected', respondedAt: new Date() }, { where: { id: connection.id } });
  const updated = await FamilyConnection.findByPk(connection.id);
  return res.json({ message: 'Rejected', connection: serializeConnection(updated) });
};

export const cancelRequest = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const id = req.params.id;
  const connection = await FamilyConnection.findByPk(id);
  if (!connection) {
    return sendError(res, 404, 'NOT_FOUND', 'Connection request not found');
  }

  if (connection.status !== 'pending') {
    return sendError(res, 409, 'CONFLICT', `Cannot cancel request in status: ${connection.status}`);
  }

  if (connection.requestedByUserId !== actorId) {
    return sendError(res, 403, 'FORBIDDEN', 'Forbidden: only requester can cancel');
  }

  await FamilyConnection.update({ status: 'cancelled', respondedAt: new Date() }, { where: { id: connection.id } });
  const updated = await FamilyConnection.findByPk(connection.id);
  return res.json({ message: 'Cancelled', connection: serializeConnection(updated) });
};

export const listAcceptedConnections = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const accessibleFamilyIds = await getAccessibleFamilyIds(actorId);
  if (accessibleFamilyIds.length === 0) {
    return res.json({ connections: [] });
  }

  const connections = await FamilyConnection.findAll({
    where: {
      status: 'accepted',
      [Op.or]: [{ familyId1: accessibleFamilyIds }, { familyId2: accessibleFamilyIds }]
    },
    order: [['updatedAt', 'DESC']]
  });

  const familyIds = Array.from(
    new Set(connections.flatMap((c) => [c.familyId1, c.familyId2]))
  );

  const [families, caseRows] = await Promise.all([
    Family.findAll({ where: { id: familyIds } }),
    FamilyCaseFamily.findAll({ where: { familyId: familyIds }, attributes: ['familyId', 'caseId'] })
  ]);

  const familyById = new Map(families.map((f) => [f.id, f]));
  const caseByFamilyId = new Map(caseRows.map((r) => [r.familyId, r.caseId]));

  const payload = connections.map((c) => {
    const left = familyById.get(c.familyId1);
    const right = familyById.get(c.familyId2);
    return {
      ...serializeConnection(c),
      family_1: left ? { ...serializeFamily(left), case_id: caseByFamilyId.get(left.id) || null } : null,
      family_2: right ? { ...serializeFamily(right), case_id: caseByFamilyId.get(right.id) || null } : null
    };
  });

  return res.json({ connections: payload });
};
