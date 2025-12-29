import sequelize from '../config/db.js';
import Family from '../models/familyModel.js';
import Member from '../models/memberModel.js';
import Permission from '../models/permissionModel.js';
import { Op } from 'sequelize';
import FamilyCaseFamily from '../models/familyCaseFamilyModel.js';
import { serializeFamily, serializeMember } from '../utils/serialize.js';
import { ensureFamilyHasCase, cleanupCaseIfEmpty } from '../services/familyCaseService.js';
import { sendError } from '../utils/response.js';

const parseBoolean = (value) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
    if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  }
  return undefined;
};

const normalizeId = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length ? trimmed : null;
};

const buildFamilyLocationPayload = (body = {}) => {
  const payload = {};

  if (body.address !== undefined) {
    payload.address = body.address ?? null;
  }

  const provinceId = normalizeId(body.province_id ?? body.provinceId);
  if (provinceId !== undefined) payload.provinceId = provinceId;

  const communeId = normalizeId(body.commune_id ?? body.communeId);
  if (communeId !== undefined) payload.communeId = communeId;

  const legacyProvinceId = normalizeId(body.legacy_province_id ?? body.legacyProvinceId);
  if (legacyProvinceId !== undefined) payload.legacyProvinceId = legacyProvinceId;

  const legacyDistrictId = normalizeId(body.legacy_district_id ?? body.legacyDistrictId);
  if (legacyDistrictId !== undefined) payload.legacyDistrictId = legacyDistrictId;

  const legacyCommuneId = normalizeId(body.legacy_commune_id ?? body.legacyCommuneId);
  if (legacyCommuneId !== undefined) payload.legacyCommuneId = legacyCommuneId;

  const isPublic = parseBoolean(body.is_public ?? body.isPublic);
  if (isPublic !== undefined) payload.isPublic = isPublic;

  return payload;
};

export const createFamily = async (req, res) => {
  const userId = req.user?.id;
  const familyName = String(req.body.family_name ?? req.body.familyName ?? '').trim();

  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  if (!familyName) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required field: family_name');
  }

  const locationPayload = buildFamilyLocationPayload(req.body);

  const { family, caseId } = await sequelize.transaction(async (transaction) => {
    const created = await Family.create({ userId, familyName, ...locationPayload }, { transaction });
    const createdCaseId = await ensureFamilyHasCase(created.id, transaction);
    return { family: created, caseId: createdCaseId };
  });
  return res.status(201).json({
    message: 'Create family success',
    family: { ...serializeFamily(family), case_id: caseId }
  });
};

export const listFamilies = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const permissions = await Permission.findAll({
    where: { userId },
    attributes: ['familyId', 'permission']
  });

  const permittedFamilyIds = permissions.map((p) => p.familyId);

  const where =
    permittedFamilyIds.length > 0
      ? { [Op.or]: [{ userId }, { id: permittedFamilyIds }] }
      : { userId };

  const families = await Family.findAll({
    where,
    order: [['createdAt', 'DESC']]
  });

  const permissionByFamilyId = new Map(permissions.map((p) => [p.familyId, p.permission]));
  const familyIds = families.map((f) => f.id);
  const caseByFamilyId =
    familyIds.length > 0
      ? new Map(
          (
            await FamilyCaseFamily.findAll({
              where: { familyId: familyIds },
              attributes: ['familyId', 'caseId']
            })
          ).map((row) => [row.familyId, row.caseId])
        )
      : new Map();

  const payload = families.map((family) => {
    const serialized = serializeFamily(family);
    const effectivePermission = family.userId === userId ? 'admin' : permissionByFamilyId.get(family.id) || null;
    return { ...serialized, permission: effectivePermission, case_id: caseByFamilyId.get(family.id) || null };
  });

  return res.json({ families: payload });
};

export const listNearbyFamilies = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
  }

  const communeId = normalizeId(req.query.commune_id ?? req.query.communeId);
  const provinceId = normalizeId(req.query.province_id ?? req.query.provinceId);
  const includeLegacy = parseBoolean(req.query.include_legacy ?? req.query.includeLegacy) || false;
  const limitRaw = Number(req.query.limit ?? 50);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.floor(limitRaw), 1), 200) : 50;

  if (!communeId && !provinceId) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing commune_id or province_id');
  }

  const where = { isPublic: true };
  if (communeId) {
    const clauses = [{ communeId }];
    if (includeLegacy) clauses.push({ legacyCommuneId: communeId });
    where[Op.or] = clauses;
  } else {
    const clauses = [{ provinceId }];
    if (includeLegacy) clauses.push({ legacyProvinceId: provinceId });
    where[Op.or] = clauses;
  }

  const families = await Family.findAll({
    where,
    order: [['createdAt', 'DESC']],
    limit
  });

  return res.json({ families: families.map(serializeFamily) });
};

export const getFamily = async (req, res) => {
  const family = req.family;
  const caseRow = await FamilyCaseFamily.findOne({
    where: { familyId: family.id },
    attributes: ['caseId']
  });
  const caseId = caseRow?.caseId || null;

  const members = await Member.findAll({
    where: { familyId: family.id },
    order: [['orderOfBirth', 'ASC'], ['createdAt', 'ASC']]
  });

  return res.json({
    family: { ...serializeFamily(family), case_id: caseId },
    members: members.map(serializeMember)
  });
};

export const updateFamily = async (req, res) => {
  const familyId = req.params.id;
  const familyName = req.body.family_name ?? req.body.familyName;

  const updates = {};
  if (familyName !== undefined) {
    const name = String(familyName || '').trim();
    if (!name) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'family_name cannot be empty');
    }
    updates.familyName = name;
  }

  Object.assign(updates, buildFamilyLocationPayload(req.body));

  if (!Object.keys(updates).length) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'No fields to update');
  }

  await Family.update(updates, { where: { id: familyId } });
  const updated = await Family.findByPk(familyId);
  return res.json({ message: 'Update family success', family: serializeFamily(updated) });
};

export const deleteFamily = async (req, res) => {
  const familyId = req.params.id;

  await sequelize.transaction(async (transaction) => {
    const caseRow = await FamilyCaseFamily.findOne({
      where: { familyId },
      attributes: ['caseId'],
      transaction
    });
    const caseId = caseRow?.caseId || null;

    await Member.destroy({ where: { familyId }, transaction });
    await Permission.destroy({ where: { familyId }, transaction });
    await FamilyCaseFamily.destroy({ where: { familyId }, transaction });
    await Family.destroy({ where: { id: familyId }, transaction });

    if (caseId) {
      await cleanupCaseIfEmpty(caseId, transaction);
    }
  });

  return res.json({ message: 'Delete family success' });
};
