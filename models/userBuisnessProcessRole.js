("use strict");
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class UserBuisnessProcessRole extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ BuisnessProcessRole, User }) {
      this.belongsTo(BuisnessProcessRole, {
        foreignKey: "buisness_process_role_id",
      });
      BuisnessProcessRole.hasMany(this, {
        foreignKey: "buisness_process_role_id",
      });
      this.belongsTo(User, {
        foreignKey: "user_id",
        as: "user_in_use_buisness_process_roles",
        targetKey: "uuid",
      });
      this.belongsTo(BuisnessProcessRole, {
        foreignKey: "buisness_process_role_id",
        as: "users",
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
  UserBuisnessProcessRole.init(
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
        unique: "unique-user-per-role",
      },
      buisness_process_role_id: {
        type: DataTypes.UUID,
        primaryKey: false,
        references: {
          model: "t_buisness_process_roles",
          key: "uuid",
        },
        onDelete: "cascade",
        onUpdate: "cascade",
        unique: "unique-user-per-role",
      },
    },
    {
      sequelize,
      modelName: "UserBuisnessProcessRole",
      tableName: "t_user_buisness_process_role",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return UserBuisnessProcessRole;
};
