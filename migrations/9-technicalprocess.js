"use strict";

module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_technical_processes", {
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
      technical_process_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      location: {
        type: DataTypes.UUID,
        references: {
          model: "t_location", // name of Source model
          key: "uuid",
        },
      },
      system_landscape: {
        type: DataTypes.UUID,
        references: {
          model: "t_system_landscape", // name of Source model
          key: "uuid",
        },
      },
      t_business_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_business_process", // name of Source model
          key: "uuid",
        },
        onDelete: "CASCADE",
      },
      validated: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      local_business_process_expert: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      local_technical_expert: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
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
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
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
    await queryInterface.dropTable("t_technical_processes");
  },
};
