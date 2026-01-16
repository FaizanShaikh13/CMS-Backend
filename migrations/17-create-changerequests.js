"use strict";
module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_change_requests", {
      id: {
        allowNull: false,
        autoIncrement: true,
        type: DataTypes.INTEGER,
      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      request_code: {
        type: DataTypes.STRING(50),
      },
      t_business_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: "blahhh",
        references: {
          model: "t_business_process", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      t_assign_group_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_assign_group", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      t_technical_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_technical_processes", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      t_configuration_item_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_configuration_items", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      on_behalf_of_user_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      process_expert_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      it_reponsible_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: "blahhh",
        references: {
          model: "t_users",
          key: "uuid",
        },
      },
      short_description: {
        type: DataTypes.STRING(150),
      },
      description: {
        type: DataTypes.TEXT,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
      t_status_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_statuses",
          key: "uuid",
        },
      },
      next_action_user: {
        type: DataTypes.UUID,
      },

      location: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      testing_done: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      created_by: {
        type: DataTypes.UUID,
        references: {
          model: "t_users",
          key: "uuid",
        },
      },
      updated_by: {
        type: DataTypes.UUID,
        references: {
          model: "t_users",
          key: "uuid",
        },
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
        allowNull: false,
        defaultValue: false,
      },
      assign_cr_to_release: {
        type: DataTypes.UUID,
        references: {
          model: "t_releases", // name of Source model
          key: "uuid",
        },
      },
      is_rejected: {
        type: DataTypes.BOOLEAN,
      },
      sap_transport_number: {
        type: DataTypes.STRING,
        allowNull: false,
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
      is_rework: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      testing_done_uat: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      from_inc: {
        type: DataTypes.STRING(100),
      },
      from_inc_value: {
        type: DataTypes.STRING(100),
      },
      risk_assessment: {
        type: DataTypes.BOOLEAN,
        defaultValue: null,
      },
      development_status: {
        type: DataTypes.UUID,
        references: {
          model: "t_developmet_status", // name of Source model
          key: "uuid",
        },
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
      },
      updated_at: {
        allowNull: false,
        type: DataTypes.DATE,
      },
    });
  },
  down: async (queryInterface, DataTypes) => {
    await queryInterface.dropTable("t_change_requests");
  },
};
