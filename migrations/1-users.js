"use strict";

module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_users", {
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
      ad_logon_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      roles: {
        type: DataTypes.TEXT,
      },
      email: {
        type: DataTypes.STRING(200),
        allowNull: false,
        unique: {
          args: true,
          msg: "Email address already in use!",
        },
      },
      designation: {
        type: DataTypes.STRING,
      },
      user_id: {
        type: DataTypes.STRING,
      },
      mobile_no: {
        type: DataTypes.STRING,
      },
      extension: {
        type: DataTypes.STRING,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
      is_Global_Process_Expert: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_IT_Responsible: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Local_Process_Expert: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_System_Owner: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Quality_Management: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Change_Review_Board: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Compliance_Review: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_IT_Compliance: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Dedicated_Authorizer: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Admin: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Requester: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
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
    await queryInterface.dropTable("t_users");
  },
};
