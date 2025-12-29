import sequelize from '../config/db.js';
import FamilyCase from '../models/familyCaseModel.js';
import FamilyCaseFamily from '../models/familyCaseFamilyModel.js';
import { propagateViewPermissionsForCase } from './casePermissionService.js';

const getCaseMemberCount = async (caseId, transaction) =>
  FamilyCaseFamily.count({ where: { caseId }, transaction });

export const ensureFamilyHasCase = async (familyId, transaction) => {
  const existing = await FamilyCaseFamily.findOne({ where: { familyId }, transaction });
  if (existing) return existing.caseId;

  const createdCase = await FamilyCase.create({}, { transaction });
  await FamilyCaseFamily.create({ caseId: createdCase.id, familyId }, { transaction });
  return createdCase.id;
};

export const assignFamilyToCase = async (familyId, caseId, transaction) => {
  const existing = await FamilyCaseFamily.findOne({ where: { familyId }, transaction });
  if (existing) {
    if (existing.caseId === caseId) return caseId;
    await FamilyCaseFamily.update({ caseId }, { where: { id: existing.id }, transaction });
    return caseId;
  }

  await FamilyCaseFamily.create({ caseId, familyId }, { transaction });
  return caseId;
};

export const getCaseIdForFamily = async (familyId, transaction) => {
  const row = await FamilyCaseFamily.findOne({ where: { familyId }, transaction });
  return row?.caseId || null;
};

export const mergeFamilyCasesForFamilies = async (familyIdA, familyIdB) => {
  return sequelize.transaction(async (transaction) => {
    const caseA = await ensureFamilyHasCase(familyIdA, transaction);
    const caseB = await ensureFamilyHasCase(familyIdB, transaction);

    if (caseA === caseB) {
      await propagateViewPermissionsForCase(caseA, transaction);
      return caseA;
    }

    const [countA, countB] = await Promise.all([
      getCaseMemberCount(caseA, transaction),
      getCaseMemberCount(caseB, transaction)
    ]);

    const toCaseId = countA >= countB ? caseA : caseB;
    const fromCaseId = toCaseId === caseA ? caseB : caseA;

    await FamilyCaseFamily.update(
      { caseId: toCaseId },
      { where: { caseId: fromCaseId }, transaction }
    );

    await FamilyCase.destroy({ where: { id: fromCaseId }, transaction });
    await propagateViewPermissionsForCase(toCaseId, transaction);
    return toCaseId;
  });
};

export const cleanupCaseIfEmpty = async (caseId, transaction) => {
  const count = await FamilyCaseFamily.count({ where: { caseId }, transaction });
  if (count === 0) {
    await FamilyCase.destroy({ where: { id: caseId }, transaction });
    return true;
  }
  return false;
};
