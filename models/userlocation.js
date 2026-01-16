"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class UserLocation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ Location, User }) {
      this.belongsTo(User, {
        foreignKey: "user_id",
        targetKey: "uuid",
      });
      this.belongsTo(Location, {
        foreignKey: "location_id",
        targetKey: "uuid",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  UserLocation.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        primaryKey: false,
        references: {
          model: "t_users",
          key: "uuid",
        },
        onDelete: "cascade",
        onUpdate: "cascade",
        unique: "unique-user-per-location",
      },
      location_id: {
        type: DataTypes.UUID,
        primaryKey: false,
        references: {
          model: "t_location",
          key: "uuid",
        },
        onDelete: "cascade",
        onUpdate: "cascade",
        unique: "unique-user-per-location",
      },
    },
    {
      sequelize,
      modelName: "UserLocation",
      tableName: "t_user_location",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return UserLocation;
};
