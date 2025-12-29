import Permission from '../models/permissionModel.js';
import Family from '../models/familyModel.js';
import FamilyCaseFamily from '../models/familyCaseFamilyModel.js';

const chunk = (arr, size) => {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};

export const propagateViewPermissionsForCase = async (caseId, transaction) => {
  const members = await FamilyCaseFamily.findAll({
    where: { caseId },
    attributes: ['familyId'],
    transaction
  });

  const familyIds = members.map((m) => m.familyId);
  if (familyIds.length <= 1) {
    return { caseId, created: 0 };
  }

  const families = await Family.findAll({
    where: { id: familyIds },
    attributes: ['id', 'userId'],
    transaction
  });

  const ownerByFamilyId = new Map(families.map((f) => [f.id, f.userId]));
  const ownerUserIds = new Set(families.map((f) => f.userId));

  const existingPermissions = await Permission.findAll({
    where: { familyId: familyIds },
    attributes: ['userId', 'familyId', 'permission'],
    transaction
  });

  const usersToPropagate = new Set([
    ...ownerUserIds,
    ...existingPermissions.map((p) => p.userId)
  ]);

  const existingPair = new Set(existingPermissions.map((p) => `${p.userId}:${p.familyId}`));

  const rows = [];
  for (const userId of usersToPropagate) {
    for (const familyId of familyIds) {
      if (ownerByFamilyId.get(familyId) === userId) continue; // owner already has implicit admin
      const key = `${userId}:${familyId}`;
      if (existingPair.has(key)) continue; // already has view/edit/admin
      rows.push({ userId, familyId, permission: 'view' });
    }
  }

  if (rows.length === 0) {
    return { caseId, created: 0 };
  }

  // Safety: avoid huge single INSERTs.
  for (const batch of chunk(rows, 1000)) {
    await Permission.bulkCreate(batch, { transaction, ignoreDuplicates: true });
  }

  return { caseId, created: rows.length };
};

