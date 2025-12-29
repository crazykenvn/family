import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const AdminUnit = sequelize.define(
  'AdminUnit',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('province', 'district', 'commune', 'province_group', 'commune_group'),
      allowNull: false
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    validFrom: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    validTo: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active'
    }
  },
  {
    tableName: 'admin_units',
    underscored: true
  }
);

export default AdminUnit;
