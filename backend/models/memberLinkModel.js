import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const MemberLink = sequelize.define(
  'MemberLink',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    memberId1: {
      type: DataTypes.UUID,
      field: 'member_id_1',
      allowNull: false
    },
    memberId2: {
      type: DataTypes.UUID,
      field: 'member_id_2',
      allowNull: false
    },
    relationship: {
      type: DataTypes.ENUM('spouse', 'sibling', 'parent_child'),
      allowNull: false
    },
    parentMemberId: {
      type: DataTypes.UUID,
      field: 'parent_member_id',
      allowNull: true
    },
    childMemberId: {
      type: DataTypes.UUID,
      field: 'child_member_id',
      allowNull: true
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
    requestedByMemberId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    targetFamilyId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    targetMemberId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    respondedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: 'member_links',
    underscored: true
  }
);

export default MemberLink;
