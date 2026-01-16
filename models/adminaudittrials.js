"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AdminAuditTrials extends Model {
    static associate({}) {}
  }
  AdminAuditTrials.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      reference_model: DataTypes.STRING,
      affected_instance: DataTypes.STRING,
      reference_table: DataTypes.STRING,
      reference_id: DataTypes.INTEGER,
      type: DataTypes.STRING,
      changes: DataTypes.TEXT,
      action: DataTypes.STRING,
      created_by_dn: DataTypes.STRING,
      created_by_email: DataTypes.STRING,
    },
    {
      sequelize,
      tableName: "t_admin_audit_trials",
      modelName: "AdminAuditTrials",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return AdminAuditTrials;
};
