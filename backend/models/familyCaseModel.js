import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const FamilyCase = sequelize.define(
  'FamilyCase',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    }
  },
  {
    tableName: 'family_cases',
    underscored: true
  }
);

export default FamilyCase;

