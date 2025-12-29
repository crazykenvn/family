import User from './userModel.js';
import Family from './familyModel.js';
import Member from './memberModel.js';
import FamilyConnection from './connectionModel.js';
import Permission from './permissionModel.js';
import FamilyCase from './familyCaseModel.js';
import FamilyCaseFamily from './familyCaseFamilyModel.js';
import MemberLink from './memberLinkModel.js';
import AdminUnit from './adminUnitModel.js';
import AdminUnitMerge from './adminUnitMergeModel.js';

export const initModels = () => {
  User.hasMany(Family, { foreignKey: 'userId' });
  Family.belongsTo(User, { foreignKey: 'userId' });

  Family.hasMany(Member, { foreignKey: 'familyId' });
  Member.belongsTo(Family, { foreignKey: 'familyId' });

  User.hasMany(Permission, { foreignKey: 'userId' });
  Permission.belongsTo(User, { foreignKey: 'userId' });

  Family.hasMany(Permission, { foreignKey: 'familyId' });
  Permission.belongsTo(Family, { foreignKey: 'familyId' });

  Member.belongsTo(Member, { as: 'parent', foreignKey: 'parentId' });
  Member.hasMany(Member, { as: 'children', foreignKey: 'parentId' });

  AdminUnit.hasMany(AdminUnit, { as: 'children', foreignKey: 'parentId' });
  AdminUnit.belongsTo(AdminUnit, { as: 'parent', foreignKey: 'parentId' });

  AdminUnit.hasMany(AdminUnitMerge, { as: 'mergeSources', foreignKey: 'fromUnitId' });
  AdminUnit.hasMany(AdminUnitMerge, { as: 'mergeTargets', foreignKey: 'toUnitId' });
  AdminUnitMerge.belongsTo(AdminUnit, { as: 'fromUnit', foreignKey: 'fromUnitId' });
  AdminUnitMerge.belongsTo(AdminUnit, { as: 'toUnit', foreignKey: 'toUnitId' });

  Family.belongsTo(AdminUnit, { as: 'province', foreignKey: 'provinceId' });
  Family.belongsTo(AdminUnit, { as: 'commune', foreignKey: 'communeId' });
  Family.belongsTo(AdminUnit, { as: 'legacyProvince', foreignKey: 'legacyProvinceId' });
  Family.belongsTo(AdminUnit, { as: 'legacyDistrict', foreignKey: 'legacyDistrictId' });
  Family.belongsTo(AdminUnit, { as: 'legacyCommune', foreignKey: 'legacyCommuneId' });

  FamilyCase.hasMany(FamilyCaseFamily, { foreignKey: 'caseId' });
  FamilyCaseFamily.belongsTo(FamilyCase, { foreignKey: 'caseId' });

  Family.hasOne(FamilyCaseFamily, { foreignKey: 'familyId' });
  FamilyCaseFamily.belongsTo(Family, { foreignKey: 'familyId' });

  return {
    User,
    Family,
    Member,
    FamilyConnection,
    Permission,
    FamilyCase,
    FamilyCaseFamily,
    MemberLink,
    AdminUnit,
    AdminUnitMerge
  };
};

export {
  User,
  Family,
  Member,
  FamilyConnection,
  Permission,
  FamilyCase,
  FamilyCaseFamily,
  MemberLink,
  AdminUnit,
  AdminUnitMerge
};
