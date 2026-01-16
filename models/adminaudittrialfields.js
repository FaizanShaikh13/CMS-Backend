"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AdminAuditTrialFields extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ AdminAuditTrials }) {
      // define association here
      this.belongsTo(AdminAuditTrials, {
        foreignKey: "reference_model",
      });
      AdminAuditTrials.hasMany(this, {
        foreignKey: "reference_model",
        as: "audit_trail_fields",
      });
    }
  }
  AdminAuditTrialFields.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      column_name: DataTypes.STRING,
      field_name: DataTypes.STRING,
      reference_model: DataTypes.STRING,
    },
    {
      sequelize,
      tableName: "t_admin_audit_trial_fields",
      modelName: "AdminAuditTrialFields",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return AdminAuditTrialFields;
};
