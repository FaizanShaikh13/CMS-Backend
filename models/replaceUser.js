("use strict");
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class ReplaceUser extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User }) {
      this.belongsTo(User, { foreignKey: "from_user_id", as: "replacedFrom" });
      User.hasMany(this, {
        foreignKey: "from_user_id",
      });
      this.belongsTo(User, { foreignKey: "to_user_id", as: "replacedTo" });
      User.hasMany(this, {
        foreignKey: "to_user_id",
        as: "replacedToMe",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  ReplaceUser.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      from_user_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_users",
          key: "uuid",
        },
        onDelete: "cascade",
        onUpdate: "cascade",
      },
      to_user_id: {
        type: DataTypes.UUID,
        references: {
          model: "t_users",
          key: "uuid",
        },
        onDelete: "cascade",
        onUpdate: "cascade",
      },
    },
    {
      sequelize,
      modelName: "ReplaceUser",
      tableName: "t_replace_user",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return ReplaceUser;
};
