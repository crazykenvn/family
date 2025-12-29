import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Permission = sequelize.define(
  'Permission',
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
    familyId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    permission: {
      type: DataTypes.ENUM('view', 'edit', 'admin'),
      allowNull: false
    }
  },
  {
    tableName: 'permissions',
    underscored: true
  }
);

export default Permission;
