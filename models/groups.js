"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class Groups extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "group_name";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];

    static joinsFields = {
      user_role_id: {
        model: "Roles",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "role_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.user_role_id,
            object._previousDataValues.user_role_id,
          ];
        },
      },
      user_ids: {
        model: "User",
        isManyToMany: true,
        whereField: "uuid",
        dispalyField: "ad_logon_name",
        whereValuesGetter: (object) => {
          return [
            ...new Set([
              ...(object.dataValues
                ? object.dataValues.user_ids || ""
                : ""
              ).split(","),
              ...(object._previousDataValues
                ? object._previousDataValues.user_ids || ""
                : ""
              ).split(","),
            ]),
          ];
        },
      },
    };
    static associate({ User, Roles, UserGroups }) {
      this.belongsToMany(User, {
        through: UserGroups,
        as: "users",
        foreignKey: "group_id",
      });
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
      // define association here
      Roles.hasOne(this, {
        foreignKey: "user_role_id",
      });
      this.belongsTo(Roles, {
        foreignKey: "user_role_id",
        as: "user_role",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  Groups.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      group_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "group name cannot be empty!",
          },
          notEmpty: { msg: "group name must not be empty" },
          len: {
            args: [0, 50],
            msg: "group name must be less than or equal to 50",
          },
        },
      },
      user_role_id: {
        type: DataTypes.UUID,
        allowNull: true,
        // validate: {
        //   notNull: {
        //     msg: "user role cannot be empty!",
        //   },
        //   notEmpty: { msg: "user role must not be empty" },
        // },
      },
      user_ids: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "user cannot be empty!",
          },
          notEmpty: { msg: "user must not be empty" },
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
      tableName: "t_group",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "Groups",
    }
  );

  applyAuditTrail(Groups);

  return Groups;
};
