"use strict";
module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_email", {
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
      to_email: {
        type: DataTypes.TEXT,
      },
      cc: {
        type: DataTypes.TEXT,
      },
      subject: {
        type: DataTypes.STRING,
      },
      status: {
        type: DataTypes.STRING,
      },
      created_by: {
        type: DataTypes.UUID,
        references: {
          model: "t_users", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      audit_trail_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_audit_trail",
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
    await queryInterface.dropTable("t_email");
  },
};
