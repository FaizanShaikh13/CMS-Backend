("use strict");
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Roles extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, UserRole }) {
      Roles.belongsTo(User, {
        foreignKey: "created_by",
      });
      User.hasMany(Roles, {
        foreignKey: "created_by",
      });

      Roles.belongsTo(User, {
        foreignKey: "updated_by",
      });

      User.hasMany(Roles, {
        foreignKey: "updated_by",
      });

      this.belongsToMany(User, {
        through: UserRole,
        as: "user_of_this_role",
        foreignKey: "role_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  Roles.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      role_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "role name cannot be empty!",
          },
          notEmpty: { msg: "role name must not be empty" },
          len: {
            args: [0, 50],
            msg: "Role name must be less than or equal to 50",
          },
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
      tableName: "t_roles",
      modelName: "Roles",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return Roles;
};
