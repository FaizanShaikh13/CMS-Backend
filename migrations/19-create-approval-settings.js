"use strict";
module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_approval_settings", {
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
      t_approval_log_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_approval_logs", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      t_approval_config_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_approval_configs", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      config_value: {
        type: DataTypes.UUID,
        references: {
          model: "t_releases", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      reason: {
        type: DataTypes.STRING(4000),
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
        type: DataTypes.DATE,
      },
      updated_at: {
        allowNull: false,
        type: DataTypes.DATE,
      },
    });
  },
  down: async (queryInterface, DataTypes) => {
    await queryInterface.dropTable("t_approval_settings");
  },
};
