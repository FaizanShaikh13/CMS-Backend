"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class BusinessProcessGroupUsers extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, BusinessProcessGroups }) {
      this.belongsTo(BusinessProcessGroups, {
        foreignKey: "business_process_group_id",
        as: "business_process_group_users",
      });
      BusinessProcessGroups.hasMany(this, {
        foreignKey: "business_process_group_id",
        as: "business_process_group_users",
      });
      this.belongsTo(User, {
        foreignKey: "user_id",
        as: "user_groups",
        targetKey: "uuid",
      });
      this.belongsTo(BusinessProcessGroups, {
        foreignKey: "business_process_group_id",
        as: "business_process_groups_user",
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
  BusinessProcessGroupUsers.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      business_process_group_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "BusinessProcessGroupUsers",
      tableName: "t_business_process_group_users",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  return BusinessProcessGroupUsers;
};
