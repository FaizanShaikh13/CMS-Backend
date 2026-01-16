"use strict";
module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_group", {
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
      group_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "group name cannot be empty!",
          },
          notEmpty: { msg: "group name must not be empty" },
          len: {
            args: [0, 50],
            msg: "group name must be less than or equal to 50",
          },
        },
      },
      user_role_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_roles", // name of Source model
          key: "uuid",
        },
      },
      user_ids: {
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
      },
      updated_by: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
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
    await queryInterface.dropTable("t_group");
  },
};
