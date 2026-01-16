"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AssignUserGroups extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, Groups, AssignGroups }) {
      this.belongsTo(User, {
        foreignKey: "user_id",
        as: "user_groups",
        targetKey: "uuid",
      });
      this.belongsTo(AssignGroups, {
        foreignKey: "assign_group_id",
        as: "assign_groups_user",
        targetKey: "uuid",
      });
      AssignGroups.hasMany(this, {
        foreignKey: "assign_group_id",
        as: "assigngroupusers",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  AssignUserGroups.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      assign_group_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "AssignUserGroups",
      tableName: "t_user_assign_group",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return AssignUserGroups;
};
