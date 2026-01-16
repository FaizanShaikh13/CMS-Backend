"use strict";
const { Model } = require("sequelize");
const db = require("./index");
module.exports = (sequelize, DataTypes) => {
  class ApprovalLogs extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate({ User, Statuses, ChangeRequests }) {
      // define association here
      this.belongsTo(User, {
        as: "approval_created_by",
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

      this.belongsTo(User, {
        foreignKey: "requester_id",
        as: "requester",
      });
      User.hasMany(this, {
        foreignKey: "requester_id",
      });
      this.belongsTo(User, {
        foreignKey: "on_behalf_of_user_id",
        as: "on_behalf_of_user",
      });
      User.hasMany(this, {
        foreignKey: "on_behalf_of_user_id",
      });
      this.belongsTo(User, {
        foreignKey: "it_responsible_id",
        as: "it_responsible",
      });
      User.hasMany(this, {
        foreignKey: "it_responsible_id",
      });
      this.belongsTo(User, {
        foreignKey: "process_expert_id",
        as: "process_expert",
      });
      User.hasMany(this, {
        foreignKey: "process_expert_id",
      });

      this.belongsTo(User, {
        foreignKey: "approval_user_id",
      });
      User.hasMany(this, {
        foreignKey: "approval_user_id",
      });

      this.belongsTo(User, {
        foreignKey: "assigned_to_user_id",
        as: "assigned_to_user",
      });
      User.hasMany(this, {
        foreignKey: "assigned_to_user_id",
      });

      /////////change request relationship/////////////
      this.belongsTo(ChangeRequests, {
        foreignKey: "t_change_request_id ",
      });
      ChangeRequests.hasMany(this, {
        foreignKey: "t_change_request_id ",
      });

      ChangeRequests.hasMany(this, {
        as: "ApprovalLogs2",
        foreignKey: "t_change_request_id ",
      });
      ChangeRequests.hasOne(this, {
        as: "start_log",
        foreignKey: "t_change_request_id ",
      });
      ChangeRequests.hasOne(this, {
        as: "end_log",
        foreignKey: "t_change_request_id ",
      });

      //////////statuses relationship////////////////
      this.belongsTo(Statuses, {
        as: "approval_status",
        foreignKey: "t_status_id",
      });
      this.belongsTo(Statuses, {
        as: "rejection_status",
        foreignKey: "rejected_t_status_id",
      });
      Statuses.hasMany(this, {
        foreignKey: "t_status_id",
      });
    }
    toJSON() {
      return {
        ...this.get(),
        id: undefined,
      };
    }
  }
  ApprovalLogs.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      action_type: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 1,
        validate: {
          notNull: {
            msg: "approval config name cannot be empty!",
          },
          notEmpty: { msg: "approval config name must not be empty" },
        },
      },
      comment: {
        type: DataTypes.TEXT,
      },
      t_change_request_id: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: "",
        validate: {
          notNull: {
            msg: "change request cannot be empty!",
          },
          notEmpty: { msg: "change request must not be empty" },
        },
        // onDelete: "CASCADE",
      },
      approval_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        validate: {
          notNull: {
            msg: "approval user cannot be empty!",
          },
          notEmpty: { msg: "approval user must not be empty" },
        },
      },
      assigned_to_user_id: {
        type: DataTypes.UUID,
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      t_status_id: {
        type: DataTypes.UUID,
      },
      rejected_t_status_id: {
        type: DataTypes.UUID,
      },
    },
    {
      sequelize,
      tableName: "t_approval_logs",
      createdAt: "created_at",
      updatedAt: "updated_at",
      modelName: "ApprovalLogs",
    }
  );

  return ApprovalLogs;
};
