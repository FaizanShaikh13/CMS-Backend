"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class TechnicalProcess extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "technical_process_name";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    static joinsFields = {
      location: {
        model: "Location",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "location_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.location,
            object._previousDataValues.location,
          ];
        },
      },
      local_business_process_expert: {
        model: "User",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "ad_logon_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.local_business_process_expert,
            object._previousDataValues.local_business_process_expert,
          ];
        },
      },
      local_technical_expert: {
        model: "User",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "ad_logon_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.local_technical_expert,
            object._previousDataValues.local_technical_expert,
          ];
        },
      },
      t_business_process_id: {
        model: "BusinessProcess",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "business_process_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.t_business_process_id,
            object._previousDataValues.t_business_process_id,
          ];
        },
      },
      system_landscape: {
        model: "SystemLandscape",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "system_landscape",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.system_landscape,
            object._previousDataValues.system_landscape,
          ];
        },
      },
    };
    static associate({ User, BusinessProcess, Location, SystemLandscape }) {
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
      ///////business process////////////////
      this.belongsTo(BusinessProcess, {
        foreignKey: "t_business_process_id",
      });
      BusinessProcess.hasMany(this, {
        foreignKey: "t_business_process_id",
        as: "technical_processs",
      });
      this.belongsTo(User, {
        foreignKey: "local_business_process_expert",
        as: "local_business_process_expert_user",
      });
      User.hasMany(this, {
        foreignKey: "local_business_process_expert",
      });

      this.belongsTo(User, {
        foreignKey: "local_technical_expert",
        as: "local_technical_expert_user",
      });
      User.hasMany(this, {
        foreignKey: "local_technical_expert",
      });

      this.belongsTo(Location, {
        foreignKey: "location",
        as: "tech_process_location",
      });
      Location.hasMany(this, {
        foreignKey: "location",
      });

      this.belongsTo(SystemLandscape, {
        foreignKey: "system_landscape",
        as: "tech_system_landscape",
      });
      SystemLandscape.hasMany(this, {
        foreignKey: "system_landscape",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  TechnicalProcess.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      technical_process_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "Technical Process Name cannot be empty!",
          },
          notEmpty: { msg: "Technical Process Name cannot be empty" },
          len: {
            args: [0, 50],
            msg: "Technical Process name must be less than or equal to 50",
          },
        },
      },
      location: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Scope cannot be empty!",
          },
          notEmpty: { msg: "Scope cannot be empty" },
        },
      },
      local_business_process_expert: {
        type: DataTypes.UUID,
      },
      local_technical_expert: {
        type: DataTypes.UUID,
      },
      system_landscape: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "System landscape cannot be empty!",
          },
          notEmpty: { msg: "System landscape cannot be empty" },
        },
      },
      validated: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      t_business_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Business process cannot be empty!",
          },
          notEmpty: { msg: "Business process cannot be empty" },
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
      tableName: "t_technical_processes",
      modelName: "TechnicalProcess",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  applyAuditTrail(TechnicalProcess);
  return TechnicalProcess;
};
