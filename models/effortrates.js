"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class EffortRates extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    static joinsFields = {};

    static associate() {
      // define association here
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  EffortRates.init(
    {
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      business_rate: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Business rate cannot be empty!",
          },
          notEmpty: { msg: "Business rate must not be empty" },
        },
      },
      it_rate: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "IT rate cannot be empty!",
          },
          notEmpty: { msg: "IT rate must not be empty" },
        },
      },
    },
    {
      sequelize,
      tableName: "t_effort_rates",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "EffortRates",
    }
  );

  applyAuditTrail(EffortRates);

  return EffortRates;
};
