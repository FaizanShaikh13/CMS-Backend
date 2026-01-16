"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class FunctionalSpecificationStatus extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "functional_specification_status";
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
      this.belongsTo(User, { foreignKey: "created_by" });
      User.hasMany(this, {
        foreignKey: "created_by",
      });

      this.belongsTo(User, { foreignKey: "updated_by" });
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
  FunctionalSpecificationStatus.init(
    {
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      functional_specification_status: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Functional Specification status cannot be empty!",
          },
          notEmpty: {
            msg: "Functional Specification status must not be empty",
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
      modelName: "FunctionalSpecificationStatus",
      tableName: "t_functional_specification_status",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  applyAuditTrail(FunctionalSpecificationStatus);

  return FunctionalSpecificationStatus;
};
