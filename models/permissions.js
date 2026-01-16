"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes, UserPermissions) => {
  class Permissions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, UserPermissions }) {
      // define association here
      this.belongsTo(User, {
        foreignKey: "created_by",
      });
      User.hasMany(this, {
        foreignKey: "created_by",
      });

      this.belongsTo(User, {
        foreignKey: "updated_by",
      });
      User.hasMany(this, {
        foreignKey: "updated_by",
      });

      this.belongsToMany(User, {
        through: UserPermissions,
        as: "user_of_this_permission",
        foreignKey: "permission_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  Permissions.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      permission_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          max: 50,
          notNull: {
            msg: "permission name cannot be empty!",
          },
          notEmpty: { msg: "permission name must not be empty" },
          len: {
            args: [0, 50],
            msg: "Permission name must be less than or equal to 50",
          },
        },
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "t_permissions",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "Permissions",
    }
  );
  return Permissions;
};
