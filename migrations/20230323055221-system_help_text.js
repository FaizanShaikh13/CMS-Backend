"use strict";
module.exports = {
  up: async (queryInterface, DataTypes) => {
    try {
      await queryInterface.createTable("t_system_help_text", {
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

        tooltip_area: {
          type: DataTypes.STRING(50),
          allowNull: false,
        },

        stage_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: "t_statuses", // name of Source model
            key: "uuid",
          },
          onDelete: "CASCADE",
        },

        short_description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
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
    } catch (error) {
      console.log(error);
    }
  },
  down: async (queryInterface, DataTypes) => {
    await queryInterface.dropTable("t_system_help_text");
  },
};
