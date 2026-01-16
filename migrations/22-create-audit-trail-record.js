"use strict";
module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_audit_trail_record", {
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
      audit_trail_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "t_audit_trail",
          key: "uuid",
        },
      },
      field: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      after: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      before: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      documents_uploaded: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      permissions_assignd: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    });
  },
  down: async (queryInterface, DataTypes) => {
    await queryInterface.dropTable("t_audit_trail_record");
  },
};
