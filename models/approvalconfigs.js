"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ApprovalConfigs extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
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
  ApprovalConfigs.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      approval_config_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "approval config name cannot be empty!",
          },
          notEmpty: { msg: "approval config name must not be empty" },
          len: {
            args: [0, 50],
            msg: "Approval Config name must be less than or equal to 50",
          },
        },
      },
      approval_type: {
        type: DataTypes.STRING(20),
        allowNull: false,
        validate: {
          notNull: {
            msg: "approval type cannot be empty!",
          },
          notEmpty: { msg: "approval type must not be empty" },
          len: {
            args: [0, 20],
            msg: "Approval type must be less than or equal to 20",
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
      tableName: "t_approval_configs",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "ApprovalConfigs",
    }
  );
  return ApprovalConfigs;
};
