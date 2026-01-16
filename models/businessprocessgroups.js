"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class BusinessProcessGroups extends Model {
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
    static associate({ User, BusinessProcessGroupUsers }) {
      this.belongsToMany(User, {
        through: BusinessProcessGroupUsers,
        as: "users",
        foreignKey: "business_process_group_id",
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
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  BusinessProcessGroups.init(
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
      tableName: "t_business_process_group",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "BusinessProcessGroups",
    }
  );

  applyAuditTrail(BusinessProcessGroups);

  return BusinessProcessGroups;
};
