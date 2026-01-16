"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ApprovalSettings extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, ApprovalLogs, Releases, ApprovalConfigs }) {
      // define association here
      //////////user relationship/////////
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

      ///////////change request relationship/////////
      this.belongsTo(ApprovalLogs, {
        foreignKey: "t_approval_log_id",
      });
      ApprovalLogs.hasMany(this, {
        foreignKey: "t_approval_log_id",
      });

      //////////approval config relationship//////
      this.belongsTo(ApprovalConfigs, {
        foreignKey: "t_approval_config_id",
      });
      ApprovalConfigs.hasMany(this, {
        foreignKey: "t_approval_config_id ",
      });

      ////////////releases relationship////////
      this.belongsTo(Releases, {
        foreignKey: "config_value",
      });
      Releases.hasMany(this, {
        foreignKey: "config_value ",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  ApprovalSettings.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      reason: {
        type: DataTypes.STRING(4000),
      },
      t_approval_log_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      t_approval_config_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      config_value: {
        type: DataTypes.UUID,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "t_approval_settings",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "ApprovalSettings",
    }
  );
  return ApprovalSettings;
};
