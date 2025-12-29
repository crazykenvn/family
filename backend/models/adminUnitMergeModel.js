import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const AdminUnitMerge = sequelize.define(
  'AdminUnitMerge',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    fromUnitId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    toUnitId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    relationType: {
      type: DataTypes.ENUM('merged_into', 'renamed_to'),
      allowNull: false,
      defaultValue: 'merged_into'
    },
    effectiveDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    }
  },
  {
    tableName: 'admin_unit_merges',
    underscored: true
  }
);

export default AdminUnitMerge;
