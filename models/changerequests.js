"use strict";
const colors = require("colors");
const { Model } = require("sequelize");

// const {
//   createFoldersAtSharePoint,
// } = require("../controller/Sharepoint/sharePointController");
module.exports = (sequelize, DataTypes) => {
  class ChangeRequests extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */

    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
    static associate({
      User,
      TechnicalProcess,
      BusinessProcess,
      ConfigurationItems,
      Statuses,
      Location,
      Releases,
      DevelopmentStatus,
      AssignGroups,
      FunctionalSpecificationStatus,
      ApprovalLogs,
      Project,
    }) {
      ///////// self relationship /////////
      this.belongsTo(this, {
        as: "former_cr",
        foreignKey: "former_cr_id",
      });

      this.hasMany(this, {
        as: "reference_crs",
        foreignKey: "uuid",
      });

      /////// user relationship////////
      this.belongsTo(User, {
        foreignKey: "created_by",
        as: "change_created_by",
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
        foreignKey: "on_behalf_of_user_id",
        as: "on_behalf_of_user",
      });
      User.hasMany(this, {
        foreignKey: "on_behalf_of_user_id",
      });

      this.belongsTo(User, {
        foreignKey: "process_expert_user_id",
        as: "process_expert_user",
      });
      User.hasMany(this, {
        foreignKey: "process_expert_user_id",
      });

      this.belongsTo(User, {
        foreignKey: "it_reponsible_user_id",
        as: "it_reponsible_user",
      });
      User.hasMany(this, {
        foreignKey: "it_reponsible_user_id",
      });
      this.belongsTo(User, {
        foreignKey: "next_action_user",
        as: "next_user",
      });
      User.hasMany(this, {
        foreignKey: "next_action_user",
      });

      ///////business process relationship///////////
      this.belongsTo(BusinessProcess, {
        foreignKey: "t_business_process_id",
        as: "change_business_process",
      });
      BusinessProcess.hasMany(this, {
        foreignKey: "t_business_process_id",
        as: "business_process",
      });

      /////// technical process relationship///////

      this.belongsTo(TechnicalProcess, {
        as: "change_technical_process",
        foreignKey: "t_technical_process_id",
      });
      TechnicalProcess.hasMany(this, {
        foreignKey: "t_technical_process_id",
        as: "technical_process",
      });
      this.belongsTo(AssignGroups, {
        as: "assigned_group",
        foreignKey: "t_assign_group_id",
      });
      AssignGroups.hasMany(this, {
        foreignKey: "t_assign_group_id",
      });

      ///////////////configuration items relationship////////
      this.belongsTo(ConfigurationItems, {
        as: "change_configuration_item",
        foreignKey: "t_configuration_item_id",
      });
      ConfigurationItems.hasMany(this, {
        foreignKey: "t_configuration_item_id",
        as: "configuration_item",
      });

      ////////statuses relationship/////////
      this.belongsTo(Statuses, {
        as: "change_status",
        foreignKey: "t_status_id",
      });
      Statuses.hasMany(this, {
        foreignKey: "t_status_id",
      });
      ////////Location///////////
      this.belongsTo(Location, {
        foreignKey: "location",
        as: "change_location",
      });
      Location.hasMany(this, {
        foreignKey: "location",
        as: "location_changes",
      });
      ////////Releases///////////
      this.belongsTo(Releases, {
        foreignKey: "assign_cr_to_release",
        as: "releas_assign_to_change",
      });
      Releases.hasMany(this, {
        foreignKey: "assign_cr_to_release",
        as: "release_assign",
      });
      this.belongsTo(DevelopmentStatus, {
        foreignKey: "development_status",
        as: "development_status_change",
      });
      DevelopmentStatus.hasMany(this, {
        foreignKey: "development_status",
      });
      this.belongsTo(FunctionalSpecificationStatus, {
        foreignKey: "functional_specification_status_id",
        as: "functional_specification_status_change",
      });
      FunctionalSpecificationStatus.hasMany(this, {
        foreignKey: "functional_specification_status_id",
        as: "functionalChanges",
      });
      /////////Initiation user Infos///////////
      this.hasMany(ApprovalLogs, {
        foreignKey: "t_change_request_id",
        as: "change_initiation_user_infos",
        scope: {
          action_type: "Initiation",
        },
      });

      ////////Assign to Project/////////
      this.belongsTo(Project, {
        as: "assign_to_project",
        foreignKey: "assign_to_project_id",
      });
      Project.hasMany(this, {
        foreignKey: "assign_to_project_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }

  //////////////////////////////////

  ChangeRequests.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      request_code: {
        type: DataTypes.STRING(50),
      },
      short_description: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notNull: {
            msg: "Short Description cannot be empty!",
          },
          notEmpty: { msg: "Short Description cannot be empty!" },
          len: {
            args: [0, 150],
            msg: "Short Description must be less than or equal to 150",
          },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Detailed Description cannot be empty!",
          },
          notEmpty: { msg: "Detailed Description cannot be empty!" },
        },
      },
      next_action_user: {
        type: DataTypes.UUID,
      },
      t_business_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: "blahhh",
        validate: {
          notNull: {
            msg: "business process  cannot be empty!",
          },
          notEmpty: { msg: "business process  cannot be empty!" },
        },
      },
      t_technical_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "technical process  cannot be empty!",
          },
          notEmpty: { msg: "technical process  cannot be empty!" },
        },
      },
      t_configuration_item_id: {
        type: DataTypes.UUID,
      },
      on_behalf_of_user_id: {
        type: DataTypes.UUID,
      },
      process_expert_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "process expert  cannot be empty!",
          },
          notEmpty: { msg: "process expert  cannot be empty!" },
        },
      },
      it_reponsible_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: "blahhh",
        validate: {
          notNull: {
            msg: "it reponsible   cannot be empty!",
          },
          notEmpty: { msg: "it reponsible  cannot be empty!" },
        },
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      id: {
        allowNull: false,
        autoIncrement: true,
        type: DataTypes.INTEGER,
      },
      is_rejected: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      uploaded_urs_before_init: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      location: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      t_status_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      is_document: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      is_training: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      is_sap_authorization: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      assign_cr_to_release: {
        type: DataTypes.UUID,
      },
      testing_done: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      sap_transport_number: {
        type: DataTypes.STRING,
      },
      process_documentation_update: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      req_training_provided: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      auth_chngs_verified_approved: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      chng_applied_prod_sys: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      showFSR: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      from_inc: {
        type: DataTypes.STRING(100),
      },
      is_rework: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      from_inc_value: {
        type: DataTypes.STRING(100),
        validate: {
          len: {
            args: [0, 100],
            msg: "Value must be less than or equal to 100",
          },
        },
      },
      risk_assessment: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      testing_done_uat: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      development_status: {
        type: DataTypes.UUID,
      },
      functional_specification_status_id: {
        type: DataTypes.UUID,
      },
      t_assign_group_id: {
        type: DataTypes.UUID,
      },
      assign_to_project_id: {
        type: DataTypes.UUID,
      },
      cr_version: {
        type: DataTypes.STRING(50),
        defaultValue: "5",
      },
      former_cr_id: {
        type: DataTypes.UUID,
      },
      is_parked: {
        type: DataTypes.BOOLEAN,
      },
      code_review_required: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      code_reviewed_and_approved: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
    },
    {
      sequelize,
      modelName: "ChangeRequests",
      tableName: "t_change_requests",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  ChangeRequests.afterCreate(async (change) => {
    // createFoldersAtSharePoint("CR" + change.id.toString().padStart(6, "0"));
    await change.update({
      request_code: "CR" + change.id.toString().padStart(6, "0"),
    });
  });
  return ChangeRequests;
};
