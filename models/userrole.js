("use strict");
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class UserRole extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ Roles, User }) {
      this.belongsTo(Roles, { foreignKey: "role_id" });
      Roles.hasMany(this, {
        foreignKey: "role_id",
      });
      this.belongsTo(User, {
        foreignKey: "user_id",
        as: "users_in_user_roles",
        targetKey: "uuid",
      });
      this.belongsTo(Roles, {
        foreignKey: "role_id",
        as: "roles_in_user_roles",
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
  UserRole.init(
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
      role_id: {
        type: DataTypes.UUID,
        primaryKey: false,
        references: {
          model: "t_roles",
          key: "uuid",
        },
        onDelete: "cascade",
        onUpdate: "cascade",
        unique: "unique-user-per-role",
      },
    },
    {
      sequelize,
      modelName: "UserRole",
      tableName: "t_user_role",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return UserRole;
};
