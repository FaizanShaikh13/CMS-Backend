const expressAsyncHandler = require("express-async-handler");
const { User, UserRole, Groups, AdminAuditTrials } = require("../models");
const { getRolesObj } = require("../utils/getRolesObj");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;
const GenericMethods = require("../middlewares/GenericMethods");

const {
  Roles,
  UserPermissions,
  ChangeRequests,
  Permissions,
  Statuses,
  DelegateUser,
  BuisnessProcessRole,
  UserBuisnessProcessRole,
  UserGroups,
  AssignUserGroups,
  BusinessProcessGroupUsers,
  AssignGroups,
  BusinessProcessGroups,
} = require("../models");
const colors = require("colors");

const uniq = require("lodash.uniq");
const { Op, literal, col, where } = require("sequelize");

var include = [
  {
    model: DelegateUser,
    as: "delegatedToMe",
    where: {
      active: true,
    },
    required: false,
    include: [
      { model: User, attributes: ["ad_logon_name"], as: "delegatedFrom" },
    ],
  },
  {
    model: DelegateUser,
    as: "myDelegatedUsers",
    where: {
      active: true,
    },
    required: false,
    include: [
      { model: User, attributes: ["ad_logon_name"], as: "delegatedTo" },
    ],
  },
  {
    model: Roles,
    as: "user_roles",
    through: { attributes: [] },
    attributes: [
      ["role_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: BuisnessProcessRole,
    as: "buisnessProcessRoles",
    through: { attributes: [] },
    attributes: [
      ["role_name", "label"],
      ["uuid", "value"],
    ],
  },

  {
    model: Permissions,
    as: "user_permissions",
    through: { attributes: [] },
    attributes: [
      ["permission_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: Groups,
    as: "user_groups",
    through: { attributes: [] },
    include: [
      {
        model: Roles,
        as: "user_role",
        attributes: [
          ["role_name", "label"],
          ["uuid", "value"],
        ],
      },
    ],
    attributes: [
      ["group_name", "label"],
      ["uuid", "value"],
    ],
  },
];

// get all users

exports.getAllUsers = expressAsyncHandler(async (req, res) => {
  let query = req.query;
  console.log(query, "\n\n\n\n");
  query.limit = +query.limit || 25;
  query.page = +query.page + 1 || 1;
  query.offset = query.limit * (query.page - 1);
  query.where = {
    active: true,
  };
  let whereOBJ = [];
  whereOBJ[Op.and] = [];
  whereOBJ[Op.or] = [];

  query.attributes = query.attributes ? query.attributes.split(",") : undefined;
  if ("all" in query) {
    whereOBJ = GenericMethods.queryBuilder(query.query, query.filters, {
      user_id: {
        name: "[User].[user_id]",
      },
      ad_logon_name: {
        name: "[User].[ad_logon_name]",
      },
      email: {
        name: "[User].[email]",
      },
      designation: {
        name: "[User].[designation]",
      },
      // user_roles: {
      //   name: "[user_roles].[role_name]",
      // },
      // buisnessProcessRoles: {
      //   name: "[buisnessProcessRoles].[role_name]",
      // },
      // user_persmissions: {
      //   name: "[user_permissions].[permission_name]",
      // },
    });

    let rolesFilters = { [Op.and]: [] };
    let roleFilter = query.filters
      ? query.filters.find((item) => {
          item = JSON.parse(item);
          return item.column === "user_roles";
        })
      : null;

    if (roleFilter) {
      roleFilter = JSON.parse(roleFilter);
      let value = Array.isArray(roleFilter.value)
        ? roleFilter.value.map((item) => `'${item.replace("'", `''`)}'`)
        : `'${roleFilter.value.replace("'", `''`)}'`;

      rolesFilters[Op.and].push({
        id: where(
          col("[User].[uuid]"),
          "in",
          literal(
            `(SELECT [user_roles->UserRole].[user_id] FROM [t_user_role] AS [user_roles->UserRole] INNER JOIN [t_roles] AS [user_roles] ON [user_roles].[uuid] = [user_roles->UserRole].[role_id] WHERE [user_roles].[role_name] in (${value.join(
              ","
            )}))`
          )
        ),
      });

      whereOBJ[Op.and] = {
        ...whereOBJ[Op.and],
        ...rolesFilters,
      };
    }

    let user_permissionsFilters = { [Op.and]: [] };
    let user_permissionFilter = query.filters
      ? query.filters.find((item) => {
          item = JSON.parse(item);
          return item.column === "user_persmissions";
        })
      : null;

    if (user_permissionFilter) {
      user_permissionFilter = JSON.parse(user_permissionFilter);
      let value = Array.isArray(user_permissionFilter.value)
        ? user_permissionFilter.value.map(
            (item) => `'${item.replace("'", `''`)}'`
          )
        : `'${user_permissionFilter.value.replace("'", `''`)}'`;

      user_permissionsFilters[Op.and].push({
        id: where(
          col("[User].[uuid]"),
          "in",
          literal(
            `(SELECT [user_permissions->UserPermissions].[user_id] FROM [t_user_permissions] AS [user_permissions->UserPermissions] INNER JOIN [t_permissions] AS [user_permissions] ON [user_permissions].[uuid] = [user_permissions->UserPermissions].[permission_id] WHERE [user_permissions].[permission_name] in (${value.join(
              ","
            )}))`
          )
        ),
      });

      whereOBJ[Op.and] = {
        ...whereOBJ[Op.and],
        ...user_permissionsFilters,
      };
    }

    let buisnessProcessRolesFilters = { [Op.and]: [] };
    let buisnessProcessRoleFilter = query.filters
      ? query.filters.find((item) => {
          item = JSON.parse(item);
          return item.column === "buisnessProcessRoles";
        })
      : null;

    if (buisnessProcessRoleFilter) {
      buisnessProcessRoleFilter = JSON.parse(buisnessProcessRoleFilter);
      let value = Array.isArray(buisnessProcessRoleFilter.value)
        ? buisnessProcessRoleFilter.value.map(
            (item) => `'${item.replace("'", `''`)}'`
          )
        : `'${buisnessProcessRoleFilter.value.replace("'", `''`)}'`;

      buisnessProcessRolesFilters[Op.and].push({
        id: where(
          col("[User].[uuid]"),
          "in",
          literal(
            `(SELECT [buisnessProcessRoles->UserBuisnessProcessRole].[user_id] FROM [t_user_buisness_process_role] AS [buisnessProcessRoles->UserBuisnessProcessRole] INNER JOIN [t_buisness_process_roles] AS [buisnessProcessRoles] ON [buisnessProcessRoles].[uuid] = [buisnessProcessRoles->UserBuisnessProcessRole].[buisness_process_role_id] WHERE [buisnessProcessRoles].[role_name] in (${value.join(
              ","
            )}))`
          )
        ),
      });

      whereOBJ[Op.and] = {
        ...whereOBJ[Op.and],
        ...buisnessProcessRolesFilters,
      };
    }

    console.log(whereOBJ);

    if (query.query) {
      let searchTerm = `%${query.query}%`;

      whereOBJ[Op.or] = where(
        col("[User].[uuid]"),
        "in",
        literal(
          `((SELECT [T_User].[uuid] FROM [t_users] AS [T_User] WHERE LOWER([T_User].[ad_logon_name]) LIKE LOWER('${searchTerm}') OR LOWER([T_User].[email]) LIKE LOWER('${searchTerm}') OR LOWER([T_User].[user_id]) LIKE LOWER('${searchTerm}'))
            UNION ALL (SELECT [user_roles->UserRole].[user_id]  FROM [t_user_role] AS [user_roles->UserRole]  INNER JOIN [t_roles] AS [user_roles]  ON [user_roles].[uuid] = [user_roles->UserRole].[role_id]  WHERE LOWER([user_roles].[role_name]) LIKE LOWER('${searchTerm}')) 
            UNION ALL (SELECT [user_permissions->UserPermissions].[user_id]  FROM [t_user_permissions] AS [user_permissions->UserPermissions]  INNER JOIN [t_permissions] AS [user_permissions]  ON [user_permissions].[uuid] = [user_permissions->UserPermissions].[permission_id]  WHERE LOWER([user_permissions].[permission_name]) LIKE LOWER('${searchTerm}')) 
            UNION ALL (SELECT [buisnessProcessRoles->UserBuisnessProcessRole].[user_id]  FROM [t_user_buisness_process_role] AS [buisnessProcessRoles->UserBuisnessProcessRole]  INNER JOIN [t_buisness_process_roles] AS [buisnessProcessRoles]  ON [buisnessProcessRoles].[uuid] = [buisnessProcessRoles->UserBuisnessProcessRole].[buisness_process_role_id]  WHERE LOWER([buisnessProcessRoles].[role_name]) LIKE LOWER('${searchTerm}')))`
        )
      );
      // whereOBJ[Op.or]["uuid"] = where(
      //   col("[User].[uuid]"),
      //   "in",
      //   literal(
      //     ``
      //   )
      // );
      // whereOBJ[Op.or]["uuid"] = where(
      //   col("[User].[uuid]"),
      //   "in",
      //   literal(
      //     ``
      //   )
      // );
    }

    console.log(whereOBJ);

    const data = JSON.parse(
      JSON.stringify(
        await User.findAndCountAll({
          logging: true,
          subQuery: false,
          where: {
            active: true,
            is_Requester: query.is_Requester ? true : [true, false, null],
            ...whereOBJ,
          },
          attributes: {
            exclude: ["buisness_process_role_ids"],
            include: [
              [
                literal(
                  "STRING_AGG(CAST([user_roles].[role_name] AS NVARCHAR(MAX)),', ')"
                ),
                "roles",
              ],
              [
                literal(
                  "STRING_AGG(CAST([user_permissions].[permission_name] AS NVARCHAR(MAX)),', ')"
                ),
                "permissions",
              ],
              [
                literal(
                  "STRING_AGG(CAST([buisnessProcessRoles].[role_name] AS NVARCHAR(MAX)),', ')"
                ),
                "buisnessProcessRolesList",
              ],
            ],
          },
          group: [
            "[User].[id]",
            "[User].[user_id]",
            "[User].[uuid]",
            "[User].[mobile_no]",
            "[User].[extension]",
            "[User].[roles]",
            "[User].[permissions]",
            "[User].[ad_logon_name]",
            "[User].[email]",
            "[User].[designation]",
            "[User].[active]",
            "[User].[is_IT_Responsible]",
            "[User].[is_Global_Process_Expert]",
            "[User].[is_Local_Process_Expert]",
            "[User].[is_System_Owner]",
            "[User].[is_Quality_Management]",
            "[User].[is_Change_Review_Board]",
            "[User].[is_Compliance_Review]",
            "[User].[is_IT_Compliance]",
            "[User].[is_Dedicated_Authorizer]",
            "[User].[is_Admin]",
            "[User].[is_Requester]",
            "[User].[is_AssignToAdmin]",
            "[User].[is_Release_Manager]",
            "[User].[is_guest]",
            "[User].[is_Project_Portfolio_Management]",
            "[User].[is_Code_Reviewer]",
            "[User].[created_at]",
            "[User].[updated_at]",
          ],
          include: [
            {
              model: Roles,
              as: "user_roles",
              through: { attributes: [] },
              attributes: [],
            },
            {
              model: BuisnessProcessRole,
              as: "buisnessProcessRoles",
              through: { attributes: [] },
              attributes: [],
            },

            {
              model: Permissions,
              as: "user_permissions",
              through: { attributes: [] },
              attributes: [],
            },
          ],

          distinct: true,
          order: [["user_id", "DESC"]],
        })
      )
    );

    return res.status(200).json({
      success: true,
      data: data.rows.map((item) => ({
        ...item,
        roles: item.roles ? [...new Set(item.roles?.split(", "))] : [],
        permissions: item.permissions
          ? [...new Set(item.permissions?.split(", "))]
          : [],
        buisnessProcessRoles: item.buisnessProcessRolesList
          ? [...new Set(item.buisnessProcessRolesList?.split(", "))]
          : [],
      })),
      total: Array.isArray(data.count) ? data.count.length : data.count,
    });
  } else {
    return await GenericMethods.GetAllData(
      User,
      {
        ...query,
        distinct: true,
        where: { active: true },
        include: include,
      },
      res,
      !query.createdAt ? [["ad_logon_name", "ASC"]] : null
    );
  }
});

exports.getAllTechnicalAndProcessExpertUser = expressAsyncHandler(
  async (req, res) => {
    let query = req.query;
    if (query.all === "all") {
      return await GenericMethods.GetAllData(
        User,
        {
          where: {
            [Op.or]: {
              is_Global_Process_Expert: true,
              is_Local_Process_Expert: true,
            },
            active: true,
            // distinct: true,
          },
          attributes: [
            [literal("CONCAT(ad_logon_name,' (',email,')')"), "ad_logon_name"],
            "email",
            "uuid",
            "id",
          ],
        },
        res,
        [["ad_logon_name", "ASC"]]
      );
    } else {
      return await GenericMethods.GetAllData(
        User,
        {
          where: { ...query, active: true },
          attributes: [
            [literal("CONCAT(ad_logon_name,' (',email,')')"), "ad_logon_name"],
            "email",
            "uuid",
            "id",
          ],
        },
        res,
        [["ad_logon_name", "ASC"]]
      );
    }
  }
);

exports.getUsersOfAssignedTo = expressAsyncHandler(async (req, res) => {
  const users = await User.findAll({
    where: {
      is_Requester: true,
      active: true,
      uuid: {
        [Op.ne]: req.user.uuid,
      },
    },
    attributes: [
      "email",
      "uuid",
      "id",
      "user_id",
      [
        literal("CONCAT([user].[ad_logon_name],' (',[user].[email],')')"),
        "ad_logon_name",
      ],
    ],
    order: [["ad_logon_name", "ASC"]],
    distinc: true,
    include,
  });
  return res.status(200).json({
    success: true,
    data: users,
  });
});

////create new uesr
exports.registerUser = expressAsyncHandler(async (req, res) => {
  const role = await Roles.findOne({
    where: {
      role_name: "Requester",
    },
  });
  const permission = await Permissions.findAll();

  await asyncForEach(req.body, async (item) => {
    const userExists = await User.findOne({
      where: {
        email: item.email,
      },
    });

    var user_id;

    if (userExists?.uuid) {
      user_id = userExists.uuid;
      await User.update(
        {
          active: true,
          roles: role.uuid,
          is_Requester: true,
        },
        {
          user: req.user,
          where: {
            email: item.email,
          },
        }
      );
      await UserPermissions.destroy({
        where: {
          user_id: userExists.uuid,
        },
      });
      await UserRole.destroy({
        where: {
          user_id: userExists.uuid,
        },
      });
    } else {
      const user = await User.create(item, { user: req.user });
      user.roles = role.uuid;
      user.is_Requester = true;
      await user.save();
      user_id = user.uuid;
      await AdminAuditTrials.findAll({
        where: {
          reference_model: "User",
          reference_table: "t_users",
          reference_id: user.id,
          action: "Created",
        },
        order: [["created_at", "ASC"]],
        limit: 2,
      })
        .then((duplicates) => {
          if (duplicates.length === 2) {
            duplicates[0].destroy();
          }
        })
        .catch((error) => {
          console.log(error);
        });
      await AdminAuditTrials.update(
        {
          created_by_dn: req.user.ad_logon_name,
          created_by_email: req.user.email,
        },
        {
          where: {
            reference_model: "User",
            reference_table: "t_users",
            reference_id: user.id,
          },
        }
      );
    }

    const permissionData = permission.map((permission) => {
      return { user_id: user_id, permission_id: permission.uuid };
    });

    await UserRole.create({ user_id: user_id, role_id: role.uuid });

    await UserPermissions.bulkCreate(permissionData);
  });
  return res.status(201).json({
    success: true,
    msg: "User synced successfully",
  });
});

/////////login user
exports.loginUser = expressAsyncHandler(async (req, res) => {
  const token = req.user.getSignedJwtToken(req.user.uuid);
  return res.status(200).json({
    success: true,
    token,
    user: req.user,
  });
});

////Update User

exports.updateuser = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  if (!req.user) {
    return res.status(401).json({ success: false, msg: `User not found` });
  }

  const user = await User.findOne({
    where: {
      uuid,
    },
  });

  if (user.active && !req.body.active) {
    const data = await this.getIsInUse(
      {
        where: {
          [Op.and]: {
            [Op.or]: {
              it_reponsible_user_id: user.uuid,
              process_expert_user_id: user.uuid,
              on_behalf_of_user_id: user.uuid,
              created_by: user.uuid,
            },
            "is_rejected": false,
            "$change_status.order$": {
              [Op.ne]: 15,
            },
          },
        },
        include: [
          {
            model: Statuses,
            as: "change_status",
            attributes: [["status_name", "label"], ["uuid", "value"], "order"],
          },
        ],
        attributes: ["request_code"],
      },
      ChangeRequests,
      "Assigned",
      "The user you are trying to deactivet is a Assigned in some change requests. Please first remove it and deactivet."
    );
    if (data.status) {
      return res.status(400).json({ ...data, status: undefined });
    }

    const userGroups = await Groups.findAll({
      include: [
        {
          model: UserGroups,
          required: true,
          where: {
            user_id: user.uuid,
          },
        },
      ],
    });

    if (userGroups && userGroups.length) {
      return res.status(400).json({
        success: false,
        status: true,
        msg: `The user you are trying to deactivate is currently assigned to the following user groups: (${userGroups.map(
          (item) => item.group_name
        )}). Please remove the user from these groups before proceeding with deactivation.`,
      });
    }

    const assignUserGroups = await AssignGroups.findAll({
      include: [
        {
          model: AssignUserGroups,
          as: "assigngroupusers",
          required: true,
          where: {
            user_id: user.uuid,
          },
        },
      ],
    });

    if (assignUserGroups && assignUserGroups.length) {
      return res.status(400).json({
        success: false,
        status: true,
        msg: `The user you are trying to deactivate is currently assigned to the following support groups: (${assignUserGroups.map(
          (item) => item.group_name
        )}). Please remove the user from these groups before proceeding with deactivation.`,
      });
    }

    const businessProcessGroupUsers = await BusinessProcessGroups.findAll({
      include: [
        {
          model: BusinessProcessGroupUsers,
          as: "business_process_group_users",
          required: true,
          where: {
            user_id: user.uuid,
          },
        },
      ],
    });

    if (businessProcessGroupUsers && businessProcessGroupUsers.length) {
      return res.status(400).json({
        success: false,
        status: true,
        msg: `The user you are trying to deactivate is currently assigned to the following buisness process groups: (${businessProcessGroupUsers.map(
          (item) => item.group_name
        )}). Please remove the user from these groups before proceeding with deactivation.`,
      });
    }
  }

  if (req.body.email) {
    if (user.email === req.body.email) {
      return res
        .status(401)
        .json({ success: false, msg: "User with this email already exist " });
    }
  }

  const roleObjMap = await getRolesObj();

  Object.entries(roleObjMap).map(([key, role]) => {
    req.body[roleObjMap[key]] = false;
  });
  const roleData = req.body.roles.split(",").map((role) => {
    req.body[roleObjMap[role]] = true;

    return { user_id: uuid, role_id: role };
  });
  if (user.is_IT_Responsible && !req.body.is_IT_Responsible) {
    const data = await this.getIsInUse(
      {
        where: {
          "it_reponsible_user_id": user.uuid,
          "is_rejected": false,
          "$change_status.order$": {
            [Op.ne]: 15,
          },
        },
        include: [
          {
            model: Statuses,
            as: "change_status",
            attributes: [["status_name", "label"], ["uuid", "value"], "order"],
          },
        ],
        attributes: ["request_code"],
      },
      ChangeRequests,
      "IT Responsible",
      "The user you are trying to update is a IT Responsible in some change requests. Please first remove it and update."
    );
    if (data.status) {
      return res.status(400).json({ ...data, status: undefined });
    }
  }

  if (
    (user.is_Global_Process_Expert && !req.body.is_Global_Process_Expert) ||
    (user.is_Local_Process_Expert && !req.body.is_Local_Process_Expert)
  ) {
    const data = await this.getIsInUse(
      {
        where: {
          "process_expert_user_id": user.uuid,
          "is_rejected": false,
          "$change_status.order$": {
            [Op.ne]: 15,
          },
        },
        include: [
          {
            model: Statuses,
            as: "change_status",
            attributes: [["status_name", "label"], ["uuid", "value"], "order"],
          },
        ],
        attributes: ["request_code"],
      },
      ChangeRequests,
      "Process Expert",
      "The user you are trying to update is a Process Expert in some change requests. Please first remove it and update."
    );
    if (data.status) {
      return res.status(400).json({ ...data, status: undefined });
    }
  }

  await UserRole.destroy({
    where: {
      user_id: uuid,
    },
  });
  if (roleData.length > 0 && req.body.roles.length > 0) {
    const userRole = await UserRole.bulkCreate(roleData);
  }

  await UserPermissions.destroy({
    where: {
      user_id: uuid,
    },
  });
  const permissionData = req.body.permissions.split(",").map((permission) => {
    return { user_id: uuid, permission_id: permission };
  });
  if (permissionData.length > 0 && req.body.permissions.length > 0) {
    await UserPermissions.bulkCreate(permissionData);
  }
  await UserBuisnessProcessRole.destroy({
    where: {
      user_id: uuid,
    },
  });
  if (req.body.buisnessProcessRoles) {
    const buisnessProcessRolesData = req.body.buisnessProcessRoles
      .split(",")
      .map((role) => {
        return { user_id: uuid, buisness_process_role_id: role };
      });

    await UserBuisnessProcessRole.bulkCreate(buisnessProcessRolesData);
  }
  req.body.buisness_process_role_ids = req.body.buisnessProcessRoles;
  await user.update({ ...req.body }, { user: req.user });

  return res.status(202).json({
    success: true,
    msg: "User sucessfully updated",
  });
});

////get single user

exports.getSingleUser = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.user;

  const user = await User.findOne({
    where: {
      uuid,
    },
    include,
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      msg: `user not found!`,
    });
  }

  return res.status(200).json({
    success: true,
    data: user,
  });
});

exports.getIsInUse = async (where, model, userRole, msg) => {
  const data = await model.findAll({
    ...where,
  });

  if (data.length >= 1) {
    const csvWriter = createCsvWriter({
      path: `./public/csvs/change request confilcts for ${userRole}.csv`,
      header: [{ id: "request_code", title: "Request Code" }],
    });

    await csvWriter.writeRecords(data);
    return {
      success: false,
      status: true,
      csvFile: `/csvs/change request confilcts for ${userRole}.csv`,
      msg: `${msg} The count of such change request(s) is ${data.length}. Refer downloaded files for more details`,
    };
  }
  return { status: false };
};

exports.deleteUsers = expressAsyncHandler(async (req, res) => {
  const users = await User.update(
    { active: false },
    {
      user: req.user,
      where: {
        email: req.body,
      },
    }
  );

  res.json({ success: true, msg: "Users Deleted Successfully" });
});
async function asyncForEach(array, callback) {
  for (let index = 0; index < array.length; index++) {
    await callback(array[index], index, array);
  }
}

const usersUpdate = async () => {
  const data = await User.update(
    { is_AssignToAdmin: false },
    {
      user: req.user,
      where: {
        is_AssignToAdmin: null,
      },
    }
  );
  console.log("done", data);
};

exports.getAllBusinessProcessGroupUsers = expressAsyncHandler(
  async (req, res) => {
    return await GenericMethods.GetAllData(
      User,
      {
        where: {
          active: true,
          is_guest: {
            [Op.or]: {
              [Op.is]: null,
              [Op.eq]: "0",
            },
          },
        },
        attributes: [
          [literal("CONCAT(ad_logon_name,' (',email,')')"), "label"],
          ["uuid", "value"],
        ],
      },
      res,
      [["ad_logon_name", "ASC"]]
    );
  }
);
// usersUpdate();

exports.getUserById = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const user = await User.findOne({
    where: {
      uuid,
    },
    include,
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      msg: `user not found!`,
    });
  }

  return res.status(200).json({
    success: true,
    data: user,
  });
});
