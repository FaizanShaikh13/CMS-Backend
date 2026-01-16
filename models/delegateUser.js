("use strict");
const { Model } = require("sequelize");
const { applyAuditTrail, genrateAuditTrail } = require("../utils/aditTrails");
module.exports = (sequelize, DataTypes) => {
  class DelegateUser extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static fieldsToExclude = [
      "uuid",
      "id",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
      "revoked_at",
    ];
    static joinsFields = {
      from_user_id: {
        model: "User",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "ad_logon_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.from_user_id,
            object._previousDataValues.from_user_id,
          ];
        },
      },
      to_user_id: {
        model: "User",
        isManyToMany: false,
        whereField: "uuid",
        dispalyField: "ad_logon_name",
        whereValuesGetter: (object) => {
          return [
            object.dataValues.to_user_id,
            object._previousDataValues.to_user_id,
          ];
        },
      },
    };
    static associate({ User }) {
      this.belongsTo(User, { foreignKey: "from_user_id", as: "delegatedFrom" });
      User.hasMany(this, {
        foreignKey: "from_user_id",
        as: "myDelegatedUsers",
      });
      this.belongsTo(User, { foreignKey: "to_user_id", as: "delegatedTo" });
      User.hasMany(this, {
        foreignKey: "to_user_id",
        as: "delegatedToMe",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  DelegateUser.init(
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
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      revoked_at: {
        type: DataTypes.DATE,
        defaultValue: null,
      },
      end_date: {
        type: DataTypes.DATE,
        defaultValue: null,
      },
    },
    {
      sequelize,
      modelName: "DelegateUser",
      tableName: "t_delegate_user",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  DelegateUser.afterCreate(async (instance, others) => {
    await genrateAuditTrail({
      modelName: DelegateUser.name,
      tableName: DelegateUser.tableName,
      action: "Created",
      instance: instance,
      fieldsToExclude: DelegateUser.fieldsToExclude,
      joinsFields: DelegateUser.joinsFields,
      affectedInstanceField: DelegateUser.affectedInstanceField,
      others,
      sequelize: DelegateUser.sequelize,
    });
  });

  DelegateUser.afterDestroy(async (instance, others) => {
    await genrateAuditTrail({
      modelName: DelegateUser.name,
      tableName: DelegateUser.tableName,
      action: "Deleted",
      instance: instance,
      fieldsToExclude: DelegateUser.fieldsToExclude,
      affectedInstanceField: DelegateUser.affectedInstanceField,
      joinsFields: DelegateUser.joinsFields,
      others,
      sequelize: DelegateUser.sequelize,
    });
  });

  DelegateUser.afterUpdate(async (instance, others) => {
    const fromUser = await DelegateUser.sequelize.models.User.findOne({
      where: {
        uuid: instance.dataValues.from_user_id,
      },
    });
    const toUser = await DelegateUser.sequelize.models.User.findOne({
      where: {
        uuid: instance.dataValues.to_user_id,
      },
    });
    let data = {
      before: {
        active: "Yes",
        from_user_id: fromUser.dataValues.ad_logon_name,
        to_user_id: toUser.dataValues.ad_logon_name,
      },
      after: {
        from_user_id: fromUser.dataValues.ad_logon_name,
        to_user_id: toUser.dataValues.ad_logon_name,
        active: "No",
      },
    };

    await DelegateUser.sequelize.models.AdminAuditTrials.create({
      reference_model: DelegateUser.name,
      reference_table: DelegateUser.tableName,
      affected_instance: null,
      changes: JSON.stringify(data),
      type: "data",
      action: "Revoked",
      created_by_dn: others?.user?.ad_logon_name || "System",
      created_by_email: others?.user?.email || "-",
    });
  });
  return DelegateUser;
};
