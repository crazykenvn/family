import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const FamilyConnection = sequelize.define(
  'FamilyConnection',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    familyId1: {
      type: DataTypes.UUID,
      field: 'family_id_1',
      allowNull: false
    },
    familyId2: {
      type: DataTypes.UUID,
      field: 'family_id_2',
      allowNull: false
    },
    relationship: {
      type: DataTypes.ENUM('spouse', 'sibling'),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending'
    },
    requestedByUserId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    requestedByFamilyId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    targetFamilyId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    respondedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: 'family_connections',
    underscored: true
  }
);

export default FamilyConnection;
