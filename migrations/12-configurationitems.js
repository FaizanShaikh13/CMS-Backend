"use strict";

module.exports = {
  up: async (queryInterface, DataTypes) => {
    await queryInterface.createTable("t_configuration_items", {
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
      configuration_item_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      product_version: {
        type: DataTypes.FLOAT,
      },
      validated: {
        type: DataTypes.TINYINT,
        allowNull: false,
      },
      t_validation_area_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_validation_areas", // name of Source model
          key: "uuid",
        },
      },

      ci_business_owner: {
        type: DataTypes.STRING(50),
      },
      ci_technical_owner: {
        type: DataTypes.STRING(50),
      },
      t_vendor_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_vendors", // name of Source model
          key: "uuid",
        },
      },
      business_purpose: {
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
    await queryInterface.dropTable("t_configuration_items");
  },
};
