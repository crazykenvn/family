import sequelize from '../config/db.js';
import { Op } from 'sequelize';
import Family from '../models/familyModel.js';
import FamilyCaseFamily from '../models/familyCaseFamilyModel.js';
import Permission from '../models/permissionModel.js';
import Member from '../models/memberModel.js';
import MemberLink from '../models/memberLinkModel.js';
import FamilyConnection from '../models/connectionModel.js';
import { ensureFamilyHasCase } from '../services/familyCaseService.js';
import { serializeFamily } from '../utils/serialize.js';
import { sendError } from '../utils/response.js';

const getAccessibleFamilyIds = async (userId) => {
  const [owned, perms] = await Promise.all([
    Family.findAll({ where: { userId }, attributes: ['id'] }),
    Permission.findAll({ where: { userId }, attributes: ['familyId', 'permission'] })
  ]);

  const permissionByFamilyId = new Map(perms.map((p) => [p.familyId, p.permission]));
  const ids = Array.from(new Set([...owned.map((f) => f.id), ...perms.map((p) => p.familyId)]));
  return { ids, permissionByFamilyId };
};

export const getCaseByFamily = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const familyId = req.family?.id || req.params.id;
  const caseId = await sequelize.transaction(async (transaction) => {
    return ensureFamilyHasCase(familyId, transaction);
  });

  const members = await FamilyCaseFamily.findAll({
    where: { caseId },
    attributes: ['familyId'],
    order: [['createdAt', 'ASC']]
  });
  const allFamilyIds = members.map((m) => m.familyId);

  const { ids: accessibleFamilyIds, permissionByFamilyId } = await getAccessibleFamilyIds(userId);
  const accessibleSet = new Set(accessibleFamilyIds);

  const families = await Family.findAll({ where: { id: allFamilyIds } });
  const familyById = new Map(families.map((f) => [f.id, f]));

  const payload = allFamilyIds.map((id) => {
    if (!accessibleSet.has(id)) {
      return { id, accessible: false };
    }

    const family = familyById.get(id);
    const permission = family?.userId === userId ? 'admin' : permissionByFamilyId.get(id) || null;
    return {
      id,
      accessible: true,
      permission,
      family: family ? { ...serializeFamily(family), case_id: caseId } : null
    };
  });

  return res.json({ case_id: caseId, families: payload });
};

const serializeMember = (member) => {
  const data = member?.get ? member.get({ plain: true }) : member;
  return {
    id: data.id,
    family_id: data.familyId,
    full_name: data.fullName,
    date_of_birth: data.dateOfBirth,
    date_of_death: data.dateOfDeath,
    gender: data.gender,
    occupation: data.occupation,
    address: data.address,
    photo_url: data.photoUrl,
    parent_id: data.parentId,
    order_of_birth: data.orderOfBirth,
    relationship: data.relationship,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};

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

const serializeFamilyConnection = (conn) => {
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

export const getCaseTree = async (req, res) => {
  const userId = req.user?.id;
  const caseId = req.params.caseId;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const membersInCase = await FamilyCaseFamily.findAll({
    where: { caseId },
    attributes: ['familyId'],
    order: [['createdAt', 'ASC']]
  });
  const familyIdsInCase = membersInCase.map((m) => m.familyId);
  if (familyIdsInCase.length === 0) {
    return sendError(res, 404, 'NOT_FOUND', 'Case not found');
  }

  const { ids: accessibleFamilyIds, permissionByFamilyId } = await getAccessibleFamilyIds(userId);
  const accessibleFamilySet = new Set(accessibleFamilyIds);
  const accessibleFamilyIdsInCase = familyIdsInCase.filter((id) => accessibleFamilySet.has(id));

  if (accessibleFamilyIdsInCase.length === 0) {
    return sendError(res, 403, 'FORBIDDEN', 'Forbidden: no access to this case');
  }

  const families = await Family.findAll({ where: { id: familyIdsInCase } });
  const familyById = new Map(families.map((f) => [f.id, f]));

  const familiesPayload = familyIdsInCase.map((id) => {
    const family = familyById.get(id);
    if (!family) return { id, accessible: false };
    const accessible = accessibleFamilySet.has(id);
    const permission = family.userId === userId ? 'admin' : permissionByFamilyId.get(id) || null;
    return {
      id,
      accessible,
      permission: accessible ? permission : null,
      family: accessible ? { ...serializeFamily(family), case_id: caseId } : null
    };
  });

  const members = await Member.findAll({
    where: { familyId: accessibleFamilyIdsInCase },
    order: [['createdAt', 'ASC']]
  });

  const memberIds = members.map((m) => m.id);
  const familyConnections = await FamilyConnection.findAll({
    where: {
      status: 'accepted',
      familyId1: accessibleFamilyIdsInCase,
      familyId2: accessibleFamilyIdsInCase
    },
    order: [['updatedAt', 'DESC']]
  });

  const memberLinks =
    memberIds.length > 0
      ? await MemberLink.findAll({
          where: {
            status: 'accepted',
            [Op.or]: [{ memberId1: memberIds }, { memberId2: memberIds }]
          }
        })
      : [];

  const memberIdSet = new Set(memberIds);
  const linksFiltered = memberLinks.filter((l) => memberIdSet.has(l.memberId1) && memberIdSet.has(l.memberId2));

  return res.json({
    case_id: caseId,
    families: familiesPayload,
    members: members.map(serializeMember),
    family_connections: familyConnections.map(serializeFamilyConnection),
    member_links: linksFiltered.map(serializeMemberLink)
  });
};

export const getCaseGraph = async (req, res) => {
  const userId = req.user?.id;
  const caseId = req.params.caseId;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const membersInCase = await FamilyCaseFamily.findAll({
    where: { caseId },
    attributes: ['familyId'],
    order: [['createdAt', 'ASC']]
  });
  const familyIdsInCase = membersInCase.map((m) => m.familyId);
  if (familyIdsInCase.length === 0) {
    return sendError(res, 404, 'NOT_FOUND', 'Case not found');
  }

  const { ids: accessibleFamilyIds } = await getAccessibleFamilyIds(userId);
  const accessibleFamilySet = new Set(accessibleFamilyIds);
  const accessibleFamilyIdsInCase = familyIdsInCase.filter((id) => accessibleFamilySet.has(id));
  if (accessibleFamilyIdsInCase.length === 0) {
    return sendError(res, 403, 'FORBIDDEN', 'Forbidden: no access to this case');
  }

  const familyConnections = await FamilyConnection.findAll({
    where: {
      status: 'accepted',
      familyId1: accessibleFamilyIdsInCase,
      familyId2: accessibleFamilyIdsInCase
    },
    order: [['updatedAt', 'DESC']]
  });

  const members = await Member.findAll({
    where: { familyId: accessibleFamilyIdsInCase },
    attributes: ['id']
  });
  const memberIds = members.map((m) => m.id);
  const memberIdSet = new Set(memberIds);

  const memberLinks =
    memberIds.length > 0
      ? await MemberLink.findAll({
          where: {
            status: 'accepted',
            [Op.or]: [{ memberId1: memberIds }, { memberId2: memberIds }]
          }
        })
      : [];
  const linksFiltered = memberLinks.filter((l) => memberIdSet.has(l.memberId1) && memberIdSet.has(l.memberId2));

  return res.json({
    case_id: caseId,
    family_connections: familyConnections.map(serializeFamilyConnection),
    member_links: linksFiltered.map(serializeMemberLink)
  });
};
