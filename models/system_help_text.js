"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class SystemHelpText extends Model {
    static affectedInstanceField = "tooltip_area";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
      "tooltip_area",
      "stage_id",
    ];
    static joinsFields = {};
    static associate({ Statuses }) {
      this.belongsTo(Statuses, {
        as: "stage",
        foreignKey: "stage_id",
      });
      Statuses.hasMany(this, {
        foreignKey: "stage_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  SystemHelpText.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      tooltip_area: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          len: {
            args: [0, 100],
            msg: "Tooltip area must be less than or equal to 50",
          },
        },
      },

      stage_id: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: "blahhh",
        validate: {
          notNull: {
            msg: "Stage cannot be empty!",
          },
          notEmpty: { msg: "Stage cannot be empty!" },
        },
      },

      short_description: {
        type: DataTypes.TEXT,
      },

      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "t_system_help_text",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "SystemHelpText",
    }
  );

  applyAuditTrail(SystemHelpText);
  return SystemHelpText;
};
