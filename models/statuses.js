"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Statuses extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User }) {
      // define association here
      this.belongsTo(User, {
        foreignKey: "created_by",
      });
      User.hasMany(this, {
        foreignKey: "created_by",
      });

      this.belongsTo(User, {
        foreignKey: "updated_by",
      });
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
  Statuses.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      status_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "status name cannot be empty!",
          },
          notEmpty: { msg: "status name must not be empty" },
          len: {
            args: [0, 50],
            msg: "Status must be less than or equal to 50",
          },
        },
      },
      order: {
        type: DataTypes.FLOAT,
        noUpdate: true,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "t_statuses",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "Statuses",
    }
  );
  return Statuses;
};
