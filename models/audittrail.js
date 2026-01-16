"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AuditTrail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ ChangeRequests, User }) {
      // define association here
      this.belongsTo(ChangeRequests, {
        as: "change_request",
        foreignKey: "change_id",
      });
      ChangeRequests.hasMany(this, {
        foreignKey: "change_id",
      });
    }
  }
  AuditTrail.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      change_id: { type: DataTypes.UUID, allowNull: false },
      updated_by_id: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      comment: {
        type: DataTypes.TEXT,
      },
      is_created: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_change_business: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "AuditTrail",
      tableName: "t_audit_trail",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return AuditTrail;
};
