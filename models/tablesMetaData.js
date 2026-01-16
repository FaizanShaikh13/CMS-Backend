"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class TablesMetaData extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User }) {
      this.belongsTo(User, {
        foreignKey: "userId",
      });
      User.hasMany(this, {
        foreignKey: "userId",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  TablesMetaData.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      tableName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "table name cannot be empty!",
          },
          notEmpty: { msg: "table name must not be empty" },
        },
      },
      hiddenColumns: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "hidden columns cannot be empty!",
          },
          notEmpty: { msg: "hidden columns must not be empty" },
        },
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "User ID cannot be empty!",
          },
          notEmpty: { msg: "User ID must not be empty" },
        },
      },
      columnOrder: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "column order cannot be empty!",
          },
          notEmpty: { msg: "column order must not be empty" },
        },
      },
      columnWidth: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "column width cannot be empty!",
          },
          notEmpty: { msg: "column width must not be empty" },
        },
      },
      pageSize: {
        type: DataTypes.INTEGER,
      },
    },
    {
      sequelize,
      tableName: "t_table_meta_data",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "TablesMetaData",
    }
  );
  return TablesMetaData;
};
