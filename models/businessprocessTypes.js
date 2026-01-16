"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class BusinessProcessTypes extends Model {
    static affectedInstanceField = "business_process_type";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    static joinsFields = {};
    static associate({}) {}

    toJSON() {
      return {
        ...this.get(),
        id: undefined,
        created_by: undefined,
        updated_by: undefined,
      };
    }
  }
  BusinessProcessTypes.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      business_process_type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "business process types name cannot be empty!",
          },
          notEmpty: { msg: "business process types name must not be empty" },
          len: {
            args: [0, 50],
            msg: "Business process types name must be less than or equal to 50",
          },
        },
      },
      emails: {
        type: DataTypes.TEXT,
      },
    },
    {
      sequelize,
      tableName: "t_business_process_types",
      modelName: "BusinessProcessTypes",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  applyAuditTrail(BusinessProcessTypes);

  return BusinessProcessTypes;
};
