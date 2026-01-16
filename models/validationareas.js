"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class ValidationAreas extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "validation_area";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    static joinsFields = {};
    static associate({ User }) {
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
    }

    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  ValidationAreas.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      validation_area: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "validation area cannot be empty!",
          },
          notEmpty: { msg: "validation area must not be empty" },
          len: {
            args: [0, 50],
            msg: "Validation area must be less than or equal to 50",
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
      tableName: "t_validation_areas",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "ValidationAreas",
    }
  );
  applyAuditTrail(ValidationAreas);

  return ValidationAreas;
};
