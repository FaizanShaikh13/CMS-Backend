"use strict";
const { Model } = require("sequelize");
const { applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class Location extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "location_name";
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ];
    static joinsFields = {};

    static associate({ User }) {
      // define association here
      this.belongsTo(User, { foreignKey: "created_by" });
      User.hasMany(this, {
        foreignKey: "created_by",
      });

      this.belongsTo(User, { foreignKey: "updated_by" });
      User.hasMany(this, {
        foreignKey: "updated_by",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  Location.init(
    {
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      location_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Scope cannot be empty!",
          },
          notEmpty: { msg: "Scope must not be empty" },
        },
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "t_location",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "Location",
    }
  );

  applyAuditTrail(Location);

  return Location;
};
