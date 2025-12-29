import { Op } from 'sequelize';
import Family from '../models/familyModel.js';
import Member from '../models/memberModel.js';
import MemberLink from '../models/memberLinkModel.js';
import Permission from '../models/permissionModel.js';
import FamilyCaseFamily from '../models/familyCaseFamilyModel.js';
import { mergeFamilyCasesForFamilies } from '../services/familyCaseService.js';
import { sendError } from '../utils/response.js';

const normalizeRelationship = (value) => String(value || '').trim().toLowerCase();
const canonicalizePair = (a, b) => (String(a) < String(b) ? [a, b] : [b, a]);

const serializeMemberLink = (link) => {
  const data = link?.get ? link.get({ plain: true }) : link;
  return {
    id: data.id,
    member_id_1: data.memberId1,
    member_id_2: data.memberId2,
    relationship: data.relationship,
    parent_member_id: data.parentMemberId,
    child_member_id: data.childMemberId,
    status: data.status,
    requested_by_user_id: data.requestedByUserId,
    requested_by_family_id: data.requestedByFamilyId,
    requested_by_member_id: data.requestedByMemberId,
    target_family_id: data.targetFamilyId,
    target_member_id: data.targetMemberId,
    responded_at: data.respondedAt,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};

const isFamilyRankAtLeast = async (userId, familyId, required) => {
  const family = await Family.findByPk(familyId);
  if (!family) return { ok: false, status: 404, message: 'Family not found' };
  if (family.userId === userId) return { ok: true, family, permission: 'admin' };

  const permission = await Permission.findOne({ where: { userId, familyId } });
  const value = permission?.permission || null;
  const rank = { view: 1, edit: 2, admin: 3 }[value] || 0;
  const requiredRank = { view: 1, edit: 2, admin: 3 }[required] || 0;

  if (rank < requiredRank) {
    return { ok: false, status: 403, message: `Forbidden: requires ${required} permission` };
  }

  return { ok: true, family, permission: value };
};

export const createMemberLink = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const fromMemberId = req.body.from_member_id ?? req.body.fromMemberId ?? req.body.member_id_1 ?? req.body.memberId1;
  const toMemberId = req.body.to_member_id ?? req.body.toMemberId ?? req.body.member_id_2 ?? req.body.memberId2;
  const relationship = normalizeRelationship(req.body.relationship);
  const parentMemberId = req.body.parent_member_id ?? req.body.parentMemberId ?? null;
  const childMemberId = req.body.child_member_id ?? req.body.childMemberId ?? null;

  if (!fromMemberId || !toMemberId || !relationship) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      'Missing required fields: from_member_id, to_member_id, relationship'
    );
  }

  if (fromMemberId === toMemberId) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'from_member_id and to_member_id must be different');
  }

  if (!['spouse', 'sibling', 'parent_child'].includes(relationship)) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'relationship must be one of: spouse, sibling, parent_child');
  }

  const [fromMember, toMember] = await Promise.all([
    Member.findByPk(fromMemberId),
    Member.findByPk(toMemberId)
  ]);

  if (!fromMember || !toMember) {
    return sendError(res, 404, 'NOT_FOUND', 'Member not found');
  }

  if (fromMember.familyId === toMember.familyId) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Cross-family link only: members must be in different families');
  }

  const fromFamilyId = fromMember.familyId;
  const toFamilyId = toMember.familyId;

  const fromAllowed = await isFamilyRankAtLeast(actorId, fromFamilyId, 'edit');
  if (!fromAllowed.ok) {
    return sendError(res, fromAllowed.status, fromAllowed.status === 403 ? 'FORBIDDEN' : 'NOT_FOUND', fromAllowed.message);
  }

  let normalizedParentId = null;
  let normalizedChildId = null;
  if (relationship === 'parent_child') {
    if (!parentMemberId || !childMemberId) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'parent_child relationship requires: parent_member_id, child_member_id');
    }

    const pair = new Set([String(fromMemberId), String(toMemberId)]);
    if (!pair.has(String(parentMemberId)) || !pair.has(String(childMemberId))) {
      return sendError(
        res,
        400,
        'VALIDATION_ERROR',
        'parent_member_id and child_member_id must match from/to members'
      );
    }

    if (String(parentMemberId) === String(childMemberId)) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'parent_member_id and child_member_id must be different');
    }

    normalizedParentId = parentMemberId;
    normalizedChildId = childMemberId;
  }

  const [memberId1, memberId2] = canonicalizePair(fromMemberId, toMemberId);

  const existing = await MemberLink.findOne({ where: { memberId1, memberId2 } });
  if (existing) {
    if (existing.status === 'accepted') {
      return sendError(res, 409, 'CONFLICT', 'Already linked', { link: serializeMemberLink(existing) });
    }
    if (existing.status === 'pending') {
      return sendError(res, 409, 'CONFLICT', 'Request already pending', { link: serializeMemberLink(existing) });
    }

    await MemberLink.update(
      {
        relationship,
        parentMemberId: normalizedParentId,
        childMemberId: normalizedChildId,
        status: 'pending',
        requestedByUserId: actorId,
        requestedByFamilyId: fromFamilyId,
        requestedByMemberId: fromMemberId,
        targetFamilyId: toFamilyId,
        targetMemberId: toMemberId,
        respondedAt: null
      },
      { where: { id: existing.id } }
    );
    const updated = await MemberLink.findByPk(existing.id);
    return res.json({ message: 'Request sent', link: serializeMemberLink(updated) });
  }

  const created = await MemberLink.create({
    memberId1,
    memberId2,
    relationship,
    parentMemberId: normalizedParentId,
    childMemberId: normalizedChildId,
    status: 'pending',
    requestedByUserId: actorId,
    requestedByFamilyId: fromFamilyId,
    requestedByMemberId: fromMemberId,
    targetFamilyId: toFamilyId,
    targetMemberId: toMemberId
  });

  return res.status(201).json({ message: 'Request sent', link: serializeMemberLink(created) });
};

export const listIncomingMemberLinkRequests = async (req, res) => {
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

  const requests = await MemberLink.findAll({
    where: { status: 'pending', targetFamilyId: adminFamilyIds },
    order: [['createdAt', 'DESC']]
  });

  return res.json({ requests: requests.map(serializeMemberLink) });
};

export const listOutgoingMemberLinkRequests = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const requests = await MemberLink.findAll({
    where: { status: 'pending', requestedByUserId: actorId },
    order: [['createdAt', 'DESC']]
  });

  return res.json({ requests: requests.map(serializeMemberLink) });
};

export const acceptMemberLinkRequest = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const id = req.params.id;
  const link = await MemberLink.findByPk(id);
  if (!link) {
    return sendError(res, 404, 'NOT_FOUND', 'Member link request not found');
  }

  if (link.status !== 'pending') {
    return sendError(res, 409, 'CONFLICT', `Cannot accept request in status: ${link.status}`);
  }

  const targetAllowed = await isFamilyRankAtLeast(actorId, link.targetFamilyId, 'admin');
  if (!targetAllowed.ok) {
    return sendError(
      res,
      targetAllowed.status,
      targetAllowed.status === 403 ? 'FORBIDDEN' : 'NOT_FOUND',
      targetAllowed.message
    );
  }

  await MemberLink.update({ status: 'accepted', respondedAt: new Date() }, { where: { id: link.id } });

  // Ensure families end up in same case; this will also propagate view permissions.
  const [m1, m2] = await Promise.all([Member.findByPk(link.memberId1), Member.findByPk(link.memberId2)]);
  if (m1 && m2) {
    await mergeFamilyCasesForFamilies(m1.familyId, m2.familyId);
  }

  const updated = await MemberLink.findByPk(link.id);
  return res.json({ message: 'Accepted', link: serializeMemberLink(updated) });
};

export const rejectMemberLinkRequest = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const id = req.params.id;
  const link = await MemberLink.findByPk(id);
  if (!link) {
    return sendError(res, 404, 'NOT_FOUND', 'Member link request not found');
  }

  if (link.status !== 'pending') {
    return sendError(res, 409, 'CONFLICT', `Cannot reject request in status: ${link.status}`);
  }

  const targetAllowed = await isFamilyRankAtLeast(actorId, link.targetFamilyId, 'admin');
  if (!targetAllowed.ok) {
    return sendError(
      res,
      targetAllowed.status,
      targetAllowed.status === 403 ? 'FORBIDDEN' : 'NOT_FOUND',
      targetAllowed.message
    );
  }

  await MemberLink.update({ status: 'rejected', respondedAt: new Date() }, { where: { id: link.id } });
  const updated = await MemberLink.findByPk(link.id);
  return res.json({ message: 'Rejected', link: serializeMemberLink(updated) });
};

export const cancelMemberLinkRequest = async (req, res) => {
  const actorId = req.user?.id;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const id = req.params.id;
  const link = await MemberLink.findByPk(id);
  if (!link) {
    return sendError(res, 404, 'NOT_FOUND', 'Member link request not found');
  }

  if (link.status !== 'pending') {
    return sendError(res, 409, 'CONFLICT', `Cannot cancel request in status: ${link.status}`);
  }

  if (link.requestedByUserId !== actorId) {
    return sendError(res, 403, 'FORBIDDEN', 'Forbidden: only requester can cancel');
  }

  await MemberLink.update({ status: 'cancelled', respondedAt: new Date() }, { where: { id: link.id } });
  const updated = await MemberLink.findByPk(link.id);
  return res.json({ message: 'Cancelled', link: serializeMemberLink(updated) });
};

export const listAcceptedMemberLinksForCase = async (req, res) => {
  const actorId = req.user?.id;
  const caseId = req.params.caseId;
  if (!actorId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  // Optional helper endpoint: accepted links for case. Case tree endpoint will use the same logic.
  const familiesInCase = await FamilyCaseFamily.findAll({
    where: { caseId },
    attributes: ['familyId']
  });
  const familyIds = familiesInCase.map((r) => r.familyId);

  const members = await Member.findAll({ where: { familyId: familyIds }, attributes: ['id'] });
  const memberIds = members.map((m) => m.id);

  const links = await MemberLink.findAll({
    where: {
      status: 'accepted',
      [Op.or]: [{ memberId1: memberIds }, { memberId2: memberIds }]
    }
  });

  return res.json({ links: links.map(serializeMemberLink) });
};
