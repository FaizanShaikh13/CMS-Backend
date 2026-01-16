"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AuditTrailRecord extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ AuditTrail }) {
      // define association here
      this.belongsTo(AuditTrail, {
        foreignKey: "audit_trail_id",
      });
      AuditTrail.hasMany(this, {
        foreignKey: "audit_trail_id",
        as: "audit_trail_records",
      });
    }
  }
  AuditTrailRecord.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      audit_trail_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      field: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      before: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      after: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      documents_uploaded: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      permissions_assignd: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "AuditTrailRecord",
      tableName: "t_audit_trail_record",
      createdAt: false,
      updatedAt: false,
    }
  );
  return AuditTrailRecord;
};
