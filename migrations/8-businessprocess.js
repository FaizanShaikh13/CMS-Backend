"use strict";

module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_business_process", {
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
      business_process_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      global_business_process_expert: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
      },
      global_technical_expert: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
      },
      business_process_group_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_business_process_group", // name of Source model
          key: "uuid",
        },
      },
      validated: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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
        onDelete: "CASCADE",
      },
      updated_by: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        onDelete: "CASCADE",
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
    await queryInterface.dropTable("t_business_process");
  },
};
