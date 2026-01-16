("use strict");
const jwt = require("jsonwebtoken");
const { Model } = require("sequelize");
const { genrateAuditTrail, applyAuditTrail } = require("../utils/aditTrails");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static affectedInstanceField = "ad_logon_name";
    static joinsFields = {
      roles: {
        model: "Roles",
        isManyToMany: true,
        whereField: "uuid",
        dispalyField: "role_name",
        whereValuesGetter: (object) => {
          return [
            ...new Set([
              ...(object.dataValues ? object.dataValues.roles || "" : "").split(
                ","
              ),
              ...(object._previousDataValues
                ? object._previousDataValues.roles || ""
                : ""
              ).split(","),
            ]),
          ];
        },
      },
      permissions: {
        model: "Permissions",
        isManyToMany: true,
        whereField: "uuid",
        dispalyField: "permission_name",
        whereValuesGetter: (object) => {
          return [
            ...new Set([
              ...(object.dataValues
                ? object.dataValues.permissions || ""
                : ""
              ).split(","),
              ...(object._previousDataValues
                ? object._previousDataValues.permissions || ""
                : ""
              ).split(","),
            ]),
          ];
        },
      },
      buisness_process_role_ids: {
        model: "BuisnessProcessRole",
        isManyToMany: true,
        whereField: "uuid",
        dispalyField: "role_name",
        whereValuesGetter: (object) => {
          return [
            ...new Set([
              ...(object.dataValues
                ? object.dataValues.buisness_process_role_ids || ""
                : ""
              ).split(","),
              ...(object._previousDataValues
                ? object._previousDataValues.buisness_process_role_ids || ""
                : ""
              ).split(","),
            ]),
          ];
        },
      },
    };

    static fieldsToExclude = [
      "id",
      "uuid",
      "is_IT_Responsible",
      "is_Global_Process_Expert",
      "is_Local_Process_Expert",
      "is_System_Owner",
      "is_Quality_Management",
      "is_Change_Review_Board",
      "is_Compliance_Review",
      "is_IT_Compliance",
      "is_Dedicated_Authorizer",
      "is_Admin",
      "is_Requester",
      "is_AssignToAdmin",
      "is_Release_Manager",
      "is_guest",
      "is_Project_Portfolio_Management",
    ];
    static associate({
      Roles,
      BuisnessProcessRole,
      UserBuisnessProcessRole,
      UserRole,
      Permissions,
      UserPermissions,
      UserGroups,
      Groups,
      AssignGroups,
      AssignUserGroups,
      BusinessProcessGroups,
      BusinessProcessGroupUsers,
    }) {
      this.belongsToMany(Roles, {
        through: UserRole,
        as: "user_roles",
        foreignKey: "user_id",
      });
      this.belongsToMany(BuisnessProcessRole, {
        through: UserBuisnessProcessRole,
        as: "buisnessProcessRoles",
        foreignKey: "user_id",
      });
      this.belongsToMany(Groups, {
        through: UserGroups,
        as: "user_groups",
        foreignKey: "user_id",
      });

      this.belongsToMany(AssignGroups, {
        through: AssignUserGroups,
        as: "assign_groups",
        foreignKey: "user_id",
      });
      this.belongsToMany(BusinessProcessGroups, {
        through: BusinessProcessGroupUsers,
        as: "business_process_groups",
        foreignKey: "user_id",
      });

      this.belongsToMany(Permissions, {
        through: UserPermissions,
        as: "user_permissions",
        foreignKey: "user_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  User.init(
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        type: DataTypes.INTEGER,
      },
      user_id: {
        type: DataTypes.STRING,
      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      mobile_no: {
        type: DataTypes.STRING,
      },
      extension: {
        type: DataTypes.STRING,
      },
      roles: {
        type: DataTypes.TEXT,
      },
      permissions: {
        type: DataTypes.TEXT,
      },
      buisness_process_role_ids: {
        type: DataTypes.TEXT,
      },
      ad_logon_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          notNull: {
            msg: "Ad Logon Name cannot be empty!",
          },
          notEmpty: { msg: "Ad Logon Name must not be empty" },
          len: {
            args: [0, 50],
            msg: "Ad logon name must be less than or equal to 50",
          },
        },
      },
      email: {
        type: DataTypes.STRING(200),
        allowNull: false,
        unique: {
          args: true,
          msg: "Email address already in use!",
        },
        validate: {
          isEmail: {
            msg: "Please enter a valid email!",
          },
          notEmpty: { msg: "email must not be empty" },
          notNull: {
            msg: "Email cannot be empty!",
          },
          len: {
            args: [0, 200],
            msg: "Email must be less than or equal to 50",
          },
        },
      },

      designation: {
        type: DataTypes.STRING,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      is_IT_Responsible: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Global_Process_Expert: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Local_Process_Expert: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_System_Owner: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Quality_Management: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Change_Review_Board: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Compliance_Review: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_IT_Compliance: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Dedicated_Authorizer: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Admin: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Requester: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_AssignToAdmin: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Release_Manager: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_guest: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Project_Portfolio_Management: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_Code_Reviewer: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: "t_users",
      modelName: "User",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );
  // Sign JWT and return
  User.prototype.getSignedJwtToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET);
  };

  applyAuditTrail(User);

  User.afterCreate(async (user, others) => {
    await genrateAuditTrail({
      modelName: "User",
      tableName: "t_users",
      action: "Created",
      instance: user,
      fieldsToExclude: User.fieldsToExclude,
      affectedInstanceField: User.affectedInstanceField,
      joinsFields: User.joinsFields,
      others,
      sequelize,
    });

    await user.update({ user_id: "UID" + user.id.toString().padStart(4, "0") });
  });

  return User;
};
