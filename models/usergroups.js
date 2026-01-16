"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class UserGroups extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, Groups }) {
      this.belongsTo(Groups, { foreignKey: "group_id" });
      Groups.hasMany(this, {
        foreignKey: "group_id",
      });
      this.belongsTo(User, {
        foreignKey: "user_id",
        as: "user_groups",
        targetKey: "uuid",
      });
      this.belongsTo(Groups, {
        foreignKey: "group_id",
        as: "groups_user",
        targetKey: "uuid",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  UserGroups.init(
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
      group_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "UserGroups",
      tableName: "t_user_group",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return UserGroups;
};
