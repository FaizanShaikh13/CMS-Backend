"use strict";

const { DataTypes } = require("sequelize/dist");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("t_approval_logs", {
      id: {
        allowNull: false,
        autoIncrement: true,
        type: Sequelize.INTEGER,
      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      t_change_request_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_change_requests", // name of Source model
          key: "uuid",
        },
      },
      approval_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      assigned_to_user_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      t_status_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_statuses", // name of Source model
          key: "uuid",
        },
      },
      process_expert_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_statuses", // name of Source model
          key: "uuid",
        },
      },
      it_responsible_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_statuses", // name of Source model
          key: "uuid",
        },
      },
      on_behalf_of_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_statuses", // name of Source model
          key: "uuid",
        },
      },
      requester_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_statuses", // name of Source model
          key: "uuid",
        },
      },
      action_type: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      comment: {
        type: DataTypes.TEXT,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
      created_by: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      updated_by: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("t_approval_logs");
  },
};
