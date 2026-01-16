"use strict";
const { Model } = require("sequelize");

const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class ConfigurationItems extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "configuration_item_name";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    static joinsFields = {
      t_vendor_id: {
        model: "Vendors",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "vendor_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.t_vendor_id,
            object._previousDataValues.t_vendor_id,
          ];
        },
      },
      t_validation_area_id: {
        model: "ValidationAreas",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "validation_area",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.t_validation_area_id,
            object._previousDataValues.t_validation_area_id,
          ];
        },
      },
    };
    static associate({ User, ValidationAreas, Vendors }) {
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

      //VALIDATION AREAS RELATIONSHIP
      this.belongsTo(ValidationAreas, {
        as: "config_validation",
        foreignKey: "t_validation_area_id",
      });
      ValidationAreas.hasMany(this, {
        as: "validation_of_config",
        foreignKey: "t_validation_area_id",
      });

      // VENDORS RELATIONSHIP
      this.belongsTo(Vendors, {
        as: "config_vendor",
        foreignKey: "t_vendor_id",
      });
      Vendors.hasMany(this, {
        as: "vendor_of_config",
        foreignKey: "t_vendor_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  ConfigurationItems.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      configuration_item_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "configuration item name cannot be empty!",
          },
          notEmpty: { msg: "configuration item name must not be empty" },
        },
      },
      product_version: {
        type: DataTypes.FLOAT,
      },
      validated: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 1,
        validate: {
          notNull: {
            msg: "validated cannot be empty!",
          },
          notEmpty: { msg: "validated must not be empty" },
        },
      },
      ci_business_owner: {
        type: DataTypes.STRING(50),
        len: {
          args: [0, 50],
          msg: "Business owner name must be less than or equal to 50",
        },
      },
      ci_technical_owner: {
        type: DataTypes.STRING(50),
        len: {
          args: [0, 50],
          msg: "Technical owner name must be less than or equal to 50",
        },
      },
      business_purpose: {
        type: DataTypes.STRING(4000),
      },
      t_vendor_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "vendor cannot be empty!",
          },
          notEmpty: { msg: "vendor must not be empty" },
        },
      },
      t_validation_area_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "validation area cannot be empty!",
          },
          notEmpty: { msg: "validation area must not be empty" },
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
      tableName: "t_configuration_items",
      modelName: "ConfigurationItems",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  applyAuditTrail(ConfigurationItems);
  return ConfigurationItems;
};
