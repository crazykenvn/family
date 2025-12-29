import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Family = sequelize.define(
  'Family',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    familyName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    provinceId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    communeId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    legacyProvinceId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    legacyDistrictId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    legacyCommuneId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  },
  {
    tableName: 'families',
    underscored: true
  }
);

export default Family;
