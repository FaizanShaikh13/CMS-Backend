"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class BusinessProcess extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "business_process_name";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    static joinsFields = {
      global_business_process_expert: {
        model: "User",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "ad_logon_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.global_business_process_expert,
            object._previousDataValues.global_business_process_expert,
          ];
        },
      },
      global_technical_expert: {
        model: "User",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "ad_logon_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.global_technical_expert,
            object._previousDataValues.global_technical_expert,
          ];
        },
      },
      business_process_group_id: {
        model: "BusinessProcessGroups",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "group_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.business_process_group_id,
            object._previousDataValues.business_process_group_id,
          ];
        },
      },
      business_process_role_id: {
        model: "BuisnessProcessRole",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "role_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.business_process_role_id,
            object._previousDataValues.business_process_role_id,
          ];
        },
      },
    };
    static associate({ User, BusinessProcessGroups,BuisnessProcessRole }) {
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
      this.belongsTo(User, {
        foreignKey: "global_business_process_expert",
        as: "global_business_process_expert_user",
      });
      User.hasMany(this, {
        foreignKey: "global_business_process_expert",
      });
      this.belongsTo(User, {
        foreignKey: "global_technical_expert",
        as: "global_technical_expert_user",
      });
      User.hasMany(this, {
        foreignKey: "global_technical_expert",
      });
      this.belongsTo(BusinessProcessGroups, {
        foreignKey: "business_process_group_id",
        as: "business_process_group",
      });
      BusinessProcessGroups.hasMany(this, {
        foreignKey: "business_process_group_id",
      });
      this.belongsTo(BuisnessProcessRole, {
        foreignKey: "business_process_role_id",
        as: "fk_business_process_role_id",
      });
      BuisnessProcessRole.hasMany(this, {
        foreignKey: "business_process_role_id",
      });
    }

    toJSON() {
      return {
        ...this.get(),
        id: undefined,
        created_by: undefined,
        updated_by: undefined,
      };
    }
  }
  BusinessProcess.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      business_process_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "business process name cannot be empty!",
          },
          notEmpty: { msg: "business process name must not be empty" },
          len: {
            args: [0, 50],
            msg: "Business process name must be less than or equal to 50",
          },
        },
      },
      business_process_type: {
        type: DataTypes.STRING(100),
        validate: {
          len: {
            args: [0, 100],
            msg: "Business process name must be less than or equal to 50",
          },
        },
      },
      global_business_process_expert: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "global business process expert cannot be empty!",
          },
          notEmpty: { msg: "global business process expert must not be empty" },
        },
      },
      global_technical_expert: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "global technical expert cannot be empty!",
          },
          notEmpty: { msg: "global technical expert must not be empty" },
        },
      },
      business_process_group_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      validated: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      business_process_role_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      
    },
    {
      sequelize,
      tableName: "t_business_process",
      modelName: "BusinessProcess",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  applyAuditTrail(BusinessProcess);

  return BusinessProcess;
};