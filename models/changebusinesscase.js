"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class ChangeBusinessCase extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    // static joinsFields = {
    //   cr_id: {
    //     model: "ChangeRequests",
    //     isManyToMany: false,
    //     whereField: "uuid",
    //     dispalyField: "uuid",
    //     whereValuesGetter: (object) => {
    //       return [
    //         object.dataValues.cr_id,
    //         object._previousDataValues.cr_id,
    //       ];
    //     },
    //   },
    //   status_id: {
    //     model: "Statuses",
    //     isManyToMany: false,
    //     whereField: "uuid",
    //     dispalyField: "status_name",
    //     whereValuesGetter: (object) => {
    //       return [
    //         object.dataValues.status_id,
    //         object._previousDataValues.status_id,
    //       ];
    //     },
    //   },
    // };

    static associate({ Statuses, ChangeRequests }) {
      // define association here

      ////////Status ID/////////

      this.belongsTo(Statuses, {
        as: "particular_status",
        foreignKey: "status_id",
      });
      Statuses.hasMany(this, {
        foreignKey: "status_id",
      });

      ////////Change Request/////////

      this.belongsTo(ChangeRequests, {
        foreignKey: "cr_id",
      });
      ChangeRequests.hasMany(this, {
        as: "change_business_case",
        foreignKey: "cr_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  ChangeBusinessCase.init(
    {
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      one_time_license_costs: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "One time lincence cost cannot be empty!",
          },
          notEmpty: { msg: "One time lincence cost must not be empty" },
        },
      },
      annual_business_costs: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Annual business costs cannot be empty!",
          },
          notEmpty: { msg: "Annual business costs must not be empty" },
        },
      },
      annual_business_benefits: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Annual business benefits cannot be empty!",
          },
          notEmpty: { msg: "Annual business benefits must not be empty" },
        },
      },
      
      cr_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "cr_id cannot be empty!",
          },
          notEmpty: { msg: "cr_id must not be empty" },
        },
      },
      status_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "status_id cannot be empty!",
          },
          notEmpty: { msg: "status_id must not be empty" },
        },
      },
      order:{
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Order cannot be empty!",
          },
          notEmpty: { msg: "Order must not be empty" },
        },
      },
      
    },
    {
      sequelize,
      tableName: "t_change_business_case",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "ChangeBusinessCase",
    }
  );

  // applyAuditTrail(ChangeBusinessCase);

  return ChangeBusinessCase;
};
