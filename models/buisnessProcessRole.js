("use strict");
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class BuisnessProcessRole extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, UserBuisnessProcessRole }) {
      this.belongsToMany(User, {
        through: UserBuisnessProcessRole,
        as: "user_buisness_process_role",
        foreignKey: "buisness_process_role_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  BuisnessProcessRole.init(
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
    },
    {
      sequelize,
      tableName: "t_buisness_process_roles",
      modelName: "BuisnessProcessRole",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return BuisnessProcessRole;
};
