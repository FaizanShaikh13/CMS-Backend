"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class UserPermissions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, Permissions }) {
      this.belongsTo(Permissions, { foreignKey: "permission_id" });
      Permissions.hasMany(this, {
        foreignKey: "permission_id",
      });
      this.belongsTo(User, {
        foreignKey: "user_id",
        as: "users_in_user_permissions",
        targetKey: "uuid",
      });
      this.belongsTo(Permissions, {
        foreignKey: "permission_id",
        as: "permissions_in_user_roles",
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
  UserPermissions.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "User UUID cannot be empty!",
          },
          notEmpty: { msg: "User UUID must not be empty" },
        },
      },
      permission_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Permission UUID must not be empty!",
          },
          notEmpty: { msg: "Permission UUID must not be empty!" },
        },
      },
    },
    {
      sequelize,
      tableName: "t_user_permissions",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "UserPermissions",
    }
  );
  return UserPermissions;
};
