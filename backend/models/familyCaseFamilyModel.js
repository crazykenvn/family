import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const FamilyCaseFamily = sequelize.define(
  'FamilyCaseFamily',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    caseId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    familyId: {
      type: DataTypes.UUID,
      allowNull: false
    }
  },
  {
    tableName: 'family_case_families',
    underscored: true
  }
);

export default FamilyCaseFamily;

