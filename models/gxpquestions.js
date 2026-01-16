"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class GxpQuestions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "question";
    static fieldsToExclude = ["uuid", "id", "created_at", "updated_at", "created_by", "updated_by"];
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
  GxpQuestions.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      question: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "question  cannot be empty!",
          },
          notEmpty: { msg: "question must not be empty" },
        },
      },
      extra_info: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      isDeleted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: "t_gxp_questions",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "GxpQuestions",
    }
  );

  applyAuditTrail(GxpQuestions);

  return GxpQuestions;
};
