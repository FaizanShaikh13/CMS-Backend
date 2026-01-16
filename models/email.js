"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Email extends Model {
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
        as: "email_audit_records",
      });
    }
  }
  Email.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      to_email: {
        type: DataTypes.TEXT,
      },
      cc: {
        type: DataTypes.TEXT,
      },
      subject: {
        type: DataTypes.STRING,
      },
      status: {
        type: DataTypes.STRING,
      },
    },
    {
      sequelize,
      modelName: "Email",
      tableName: "t_email",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return Email;
};
