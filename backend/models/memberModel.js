import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Member = sequelize.define(
  'Member',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    familyId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    dateOfDeath: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    gender: {
      type: DataTypes.ENUM('male', 'female'),
      allowNull: true
    },
    occupation: {
      type: DataTypes.STRING,
      allowNull: true
    },
    address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    photoUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    orderOfBirth: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    relationship: {
      type: DataTypes.ENUM('parent', 'spouse', 'child', 'sibling'),
      allowNull: true
    }
  },
  {
    tableName: 'members',
    underscored: true
  }
);

export default Member;
