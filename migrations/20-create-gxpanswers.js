"use strict";
module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_gxp_answers", {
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
      t_change_request_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_change_requests", // name of Source model
          key: "uuid",
        },
        // onDelete: "CASCADE",
      },
      t_gxp_question_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_gxp_questions", // name of Source model
          key: "uuid",
        },
        onDelete: "CASCADE",
      },
      answer: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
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
    await queryInterface.dropTable("t_gxp_answers");
  },
};
