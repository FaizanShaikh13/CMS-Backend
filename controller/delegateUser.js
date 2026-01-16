const EAH = require("express-async-handler");
const {
  Roles,
  UserRole,
  UserPermissions,
  Permissions,
  BusinessProcessGroups,
  BusinessProcessGroupUsers,
  BusinessProcess,
  AssignUserGroups,
  AssignGroups,
  ChangeRequests,
  Statuses,
  DelegateUser,
  User,
  UserGroups,
  Groups,
  AdminAuditTrials,
  UserBuisnessProcessRole,
  BuisnessProcessRole,
} = require("../models");
const sp = require("../config/SPConnnection");
const {
  getDelegationCreatedMail,
  getDelegationRevokedMail,
} = require("../utils/emails/delegationEmail");
const sendMail = require("../utils/SendEmail");
const { Op, where, fn, col, DATE, literal } = require("sequelize");
const moment = require("moment");
const delegateCheckSwitch = {
  roles: async (req, res) => {
    const fromUserRoles = await Roles.findAll({
      include: [
        { model: UserRole, where: { user_id: req.query.delegate_from } },
      ],
    });
    const toUserRoles = await Roles.findAll({
      include: [{ model: UserRole, where: { user_id: req.query.delegate_to } }],
    });
    let toUserRolesUuids = toUserRoles.map((item) => item.uuid);
    let newArr = fromUserRoles.map((item) => {
      let obj = {
        ...item.dataValues,
        predecessor: true,
        successor: toUserRolesUuids.includes(item.uuid),
      };
      return {
        ...obj,
        status:
          obj.predecessor === obj.successor ? "No Conflicts" : "Incompatible",
      };
    });

    return res.json({
      data: newArr,
    });
  },
  businessProcessRoles: async (req, res) => {
    const fromUserBusinessProcessRoles = await BuisnessProcessRole.findAll({
      attributes: ["uuid", "role_name"],
      include: [
        {
          model: User,
          attributes: ["email", "ad_logon_name"],
          as: "user_buisness_process_role",
          where: { uuid: req.query.delegate_from },
          required: true,
          through: {
            attributes: [], // Exclude UserBuisnessProcessRole table columns
          },
        },
      ],
    });

    const toUserBusinessProcessRoles = await BuisnessProcessRole.findAll({
      attributes: ["uuid", "role_name"],
      include: [
        {
          model: User,
          attributes: ["email", "ad_logon_name"],
          as: "user_buisness_process_role",
          where: { uuid: req.query.delegate_to },
          required: true,
          through: {
            attributes: [], // Exclude UserBuisnessProcessRole table columns
          },
        },
      ],
    });
    let toUserBusinessProcessRolesUuids = toUserBusinessProcessRoles.map(
      (item) => item.uuid
    );

    let newArr = fromUserBusinessProcessRoles.map((item) => {
      let obj = {
        ...item.dataValues,
        predecessor: true,
        successor: toUserBusinessProcessRolesUuids.includes(item.uuid),
      };
      return {
        ...obj,
        status:
          obj.predecessor === obj.successor ? "No Conflicts" : "Incompatible",
      };
    });

    console.log("fromUserBusinessProcessRoles", fromUserBusinessProcessRoles);

    return res.json({
      data: newArr,
    });
  },
  permissons: async (req, res) => {
    const fromUserPermissions = await Permissions.findAll({
      include: [
        { model: UserPermissions, where: { user_id: req.query.delegate_from } },
      ],
    });
    const toUserPermissions = await Permissions.findAll({
      include: [
        { model: UserPermissions, where: { user_id: req.query.delegate_to } },
      ],
    });
    let toUserPermissionsUuids = toUserPermissions.map((item) => item.uuid);
    let newArr = fromUserPermissions.map((item) => {
      let obj = {
        ...item.dataValues,
        predecessor: true,
        successor: toUserPermissionsUuids.includes(item.uuid),
      };
      return {
        ...obj,
        status:
          obj.predecessor === obj.successor ? "No Conflicts" : "Incompatible",
      };
    });

    return res.json({
      data: newArr,
    });
  },
  businessProcessGroups: async (req, res) => {
    const fromUserBusinessProcessGroups = await BusinessProcessGroups.findAll({
      attributes: [
        [
          literal(
            `(select STRING_AGG(CAST(dummyData.code as nvarchar(MAX)), ', ') as "result" from (SELECT [ChangeRequests].[uuid], [ChangeRequests].[request_code] as code, [change_status].[uuid] AS [change_status.uuid], [change_status].[order] AS [change_status.order] FROM [t_change_requests] AS [ChangeRequests] LEFT OUTER JOIN [t_statuses] AS [change_status] ON [ChangeRequests].[t_status_id] = [change_status].[uuid] WHERE [ChangeRequests].[active] = 1 AND [ChangeRequests].[is_rejected] = 0 AND [change_status].[order] != 15 AND [ChangeRequests].[t_business_process_id] = [BusinessProcesses].[uuid]) as dummyData)`
          ),
          "request_codes",
        ],
        "group_name",
        "uuid",
      ],
      logging: true,
      include: [
        {
          model: BusinessProcessGroupUsers,
          as: "business_process_group_users",
          attributes: [],
          where: { user_id: req.query.delegate_from },
        },
        {
          attributes: ["uuid"],
          model: BusinessProcess,
        },
      ],
    });

    const toUserBusinessProcessGroups = await BusinessProcessGroups.findAll({
      include: [
        {
          model: BusinessProcessGroupUsers,
          as: "business_process_group_users",
          where: { user_id: req.query.delegate_to },
        },
      ],
    });

    let toUserGroupsUuids = toUserBusinessProcessGroups.map(
      (item) => item.uuid
    );
    let newArr = fromUserBusinessProcessGroups.map((item) => {
      let obj = {
        ...item.dataValues,
        predecessor: true,
        successor: toUserGroupsUuids.includes(item.uuid),
      };
      return {
        ...obj,
        status: !obj.request_codes
          ? "No Conflicts"
          : obj.predecessor === obj.successor && obj.request_codes.length
          ? "No Conflicts"
          : "Incompatible",
      };
    });

    return res.json({
      data: newArr,
    });
  },
  supportGroups: async (req, res) => {
    const fromUserSupportGroups = await AssignGroups.findAll({
      attributes: [
        [
          literal(
            `(select STRING_AGG(CAST(dummyData.code as nvarchar(MAX)), ', ') as "result" from (SELECT [ChangeRequests].[uuid], [ChangeRequests].[request_code] as code, [change_status].[uuid] AS [change_status.uuid], [change_status].[order] AS [change_status.order] FROM [t_change_requests] AS [ChangeRequests] LEFT OUTER JOIN [t_statuses] AS [change_status] ON [ChangeRequests].[t_status_id] = [change_status].[uuid] WHERE [ChangeRequests].[active] = 1 AND [ChangeRequests].[is_rejected] = 0 AND [change_status].[order] != 15 AND [ChangeRequests].[t_assign_group_id] = [AssignGroups].[uuid]) as dummyData)`
          ),
          "request_codes",
        ],
        "group_name",
        "uuid",
      ],
      logging: true,
      include: [
        {
          model: AssignUserGroups,
          as: "assigngroupusers",
          attributes: [],
          where: { user_id: req.query.delegate_from },
        },
      ],
    });

    const toUserSupportGroups = await AssignGroups.findAll({
      include: [
        {
          model: AssignUserGroups,
          as: "assigngroupusers",
          where: { user_id: req.query.delegate_to },
        },
      ],
    });

    let toUserGroupsUuids = toUserSupportGroups.map((item) => item.uuid);
    let newArr = fromUserSupportGroups.map((item) => {
      let obj = {
        ...item.dataValues,
        predecessor: true,
        successor: toUserGroupsUuids.includes(item.uuid),
      };
      return {
        ...obj,
        status: !obj.request_codes
          ? "No Conflicts"
          : obj.predecessor === obj.successor && obj.request_codes.length
          ? "No Conflicts"
          : "Incompatible",
      };
    });

    return res.json({
      data: newArr,
    });
  },
  userGroups: async (req, res) => {
    const fromUserGroups = await Groups.findAll({
      include: [
        { model: UserGroups, where: { user_id: req.query.delegate_from } },
      ],
    });
    const toUserGroups = await Groups.findAll({
      include: [
        { model: UserGroups, where: { user_id: req.query.delegate_to } },
      ],
    });
    let toUserGroupsUuids = toUserGroups.map((item) => item.uuid);
    let newArr = fromUserGroups.map((item) => {
      let obj = {
        ...item.dataValues,
        predecessor: true,
        successor: toUserGroupsUuids.includes(item.uuid),
      };
      return {
        ...obj,
        status:
          obj.predecessor === obj.successor ? "No Conflicts" : "Incompatible",
      };
    });

    return res.json({
      data: newArr,
    });
  },
  userRepetition: async (req, res) => {
    const crs = await ChangeRequests.findAll({
      where: {
        "active": true,
        "is_rejected": false,
        "$[change_status].[order]$": {
          [Op.ne]: 15,
        },
        "process_expert_user_id": req.query.delegate_to,
        "created_by": req.query.delegate_from,
      },
      attributes: ["request_code", "uuid"],
      include: [
        {
          model: Statuses,
          as: "change_status",
          attributes: ["order"],
        },
      ],
    });

    return res.json({
      data: crs,
    });
  },
};

exports.managePermissions = async ({
  delegate_from,
  delegate_to,
  role,
  isReplace,
}) => {
  const crs = await ChangeRequests.findAll({
    where: {
      "$[change_status].[order]$": [1, 2, 3, 8],
      "next_action_user": delegate_from,
      "created_by": delegate_from,
    },

    include: [
      {
        model: Statuses,
        as: "change_status",
        attributes: [["status_name", "label"], ["uuid", "value"], "order"],
      },
    ],
  });
  const user = await User.findOne({
    where: {
      uuid: delegate_to,
    },
  });
  const fromUser = await User.findOne({
    where: {
      uuid: delegate_from,
    },
  });
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();

  let orderDirObj = {
    1: "URS",
    2: "GxP",
    3: "Risk_Analysis",
    8: "UAT",
  };

  for (const cr of crs) {
    var params = {
      logonname: user.email,
      listTitle: `${process.env.SP_DIR_PATH.slice(1)}${`/${cr.request_code}/${
        orderDirObj[cr.change_status.order]
      }`}`,
      targetRoleDefinitionName: "Edit",
      actiontype: role, // accepts 'add' or 'revoke'
      domainGroup: null,
    };
    await sp.setUserPermission(params);

    if (isReplace) {
      var params = {
        logonname: fromUser.email,
        listTitle: `${process.env.SP_DIR_PATH.slice(1)}${`/${cr.request_code}/${
          orderDirObj[cr.change_status.order]
        }`}`,
        targetRoleDefinitionName: "Edit",
        actiontype: "revoke", // accepts 'add' or 'revoke'
        domainGroup: null,
      };
      await sp.setUserPermission(params);
    }
  }
};

exports.checkCompatibility = EAH(async (req, res) => {
  if (req.query.delegate_from && req.query.delegate_to) {
    return delegateCheckSwitch[req.params.for]
      ? await delegateCheckSwitch[req.params.for](req, res)
      : null;
  } else {
    return res.send();
  }
});

exports.createDelegation = EAH(async (req, res) => {
  const isActiveDelegation = await DelegateUser.findAll({
    where: {
      active: true,
      from_user_id: req.body.delegate_from,
      to_user_id: req.body.delegate_to,
    },
  });
  if (isActiveDelegation.length) {
    return res.status(400).send({
      success: false,
      msg: `There is an active delegation is present for these users.`,
    });
  }

  const delegation = await DelegateUser.create(
    {
      from_user_id: req.body.delegate_from,
      to_user_id: req.body.delegate_to,
      end_date: req.body.end_date,
    },
    { user: req.user }
  );

  const fromUser = await User.findOne({
    where: {
      uuid: req.body.delegate_from,
    },
  });
  const toUser = await User.findOne({
    where: {
      uuid: req.body.delegate_to,
    },
  });
  await this.managePermissions({ ...req.body, role: "add" });
  sendMail({
    to: toUser.email,
    cc: [fromUser.email, req.user.email],
    html: getDelegationCreatedMail({
      delegated_from: fromUser.ad_logon_name,
      delegated_by: req.user.ad_logon_name,
      delegated_to: toUser.ad_logon_name,
    }),
    subject: "Task Delegation in CMS Application",
  });
  return res.json({
    data: delegation,
  });
});

exports.getActiveDelegations = EAH(async (req, res) => {
  let query = {};
  if (!req.user.is_Admin) {
    query = {
      [Op.or]: [{ from_user_id: req.user.uuid }, { to_user_id: req.user.uuid }],
    };
  }
  const delegations = await DelegateUser.findAndCountAll({
    where: {
      active: true,
      ...query,
    },
    distinct: true,
    order: [["created_at", "DESC"]],
    include: [
      { model: User, attributes: ["ad_logon_name"], as: "delegatedFrom" },
      { model: User, attributes: ["ad_logon_name"], as: "delegatedTo" },
    ],
  });
  return res.json({ data: delegations.rows, total: delegations.count });
});

exports.getPreviousDelegations = EAH(async (req, res) => {
  let query = {};
  if (!req.user.is_Admin) {
    query = {
      [Op.or]: [{ from_user_id: req.user.uuid }, { to_user_id: req.user.uuid }],
    };
  }
  const delegations = await DelegateUser.findAndCountAll({
    where: {
      active: false,
      ...query,
    },
    order: [["created_at", "DESC"]],
    distinct: true,
    include: [
      { model: User, attributes: ["ad_logon_name"], as: "delegatedFrom" },
      { model: User, attributes: ["ad_logon_name"], as: "delegatedTo" },
    ],
  });
  return res.json({ data: delegations.rows, total: delegations.count });
});

exports.revokeDelegationAPI = EAH(async (req, res) => {
  await this.revokeDelegation(req.params.uuid, req.user);
  return res.json({
    success: true,
    msg: "Delegation revoked successfully",
  });
});

exports.revokeDelegation = async (id, user) => {
  const delegation = await DelegateUser.findOne({
    where: {
      uuid: id,
    },
  });

  await delegation.update(
    {
      active: false,
      revoked_at: Date.now(),
    },
    { user: user }
  );

  const fromUser = await User.findOne({
    where: {
      uuid: delegation.from_user_id,
    },
  });
  const toUser = await User.findOne({
    where: {
      uuid: delegation.to_user_id,
    },
  });
  await this.managePermissions({
    delegate_from: delegation.from_user_id,
    delegate_to: delegation.to_user_id,
    role: "revoke",
  });

  sendMail({
    to: toUser.email,
    cc: [fromUser.email, user?.email],
    html: getDelegationRevokedMail({
      delegated_from: fromUser.ad_logon_name,
      delegated_by: user?.ad_logon_name || "System",
      delegated_to: toUser.ad_logon_name,
    }),
    subject: "Revocation of delegated tasks in CMS Application",
  });
};

exports.checkAndRevokDelegationsFN = async () => {
  const data = await DelegateUser.findAll({
    where: {
      end_date: where(
        literal("CONVERT(DATE, [end_date])"),
        "=",
        moment(new Date()).format("YYYY-MM-DD")
      ),
      revoked_at: null,
    },
  });
  for (const item of data) {
    await this.revokeDelegation(item.uuid);
  }
};
