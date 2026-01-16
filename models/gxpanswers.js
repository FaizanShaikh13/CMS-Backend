"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class GxpAnswers extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, ChangeRequests, GxpQuestions }) {
      // define association here
      ////////user relationship////////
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

      ////////change request relationship////////
      this.belongsTo(ChangeRequests, {
        foreignKey: "t_change_request_id",
      });
      ChangeRequests.hasMany(this, {
        foreignKey: "t_change_request_id",
      });

      ///////// gxp questions relationship//////////

      this.belongsTo(GxpQuestions, {
        foreignKey: "t_gxp_question_id",
        onDelete: "cascade",
      });
      GxpQuestions.hasMany(this, {
        foreignKey: "t_gxp_question_id",
        onDelete: "cascade",
        hooks: true,
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  GxpAnswers.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      answer: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        validate: {
          notNull: {
            msg: "answer cannot be empty!",
          },
          notEmpty: { msg: "answer must not be empty" },
        },
      },
      t_change_request_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      t_gxp_question_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "t_gxp_answers",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "GxpAnswers",
    }
  );

  return GxpAnswers;
};
