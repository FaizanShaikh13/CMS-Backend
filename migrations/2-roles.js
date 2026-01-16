"use strict";

module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_roles", {
      id: {
        allowNull: false,
        autoIncrement: true,
        type: DataTypes.INTEGER,
      },
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      role_name: {
        type: DataTypes.STRING(50),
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
    await queryInterface.dropTable("t_roles");
  },
};
