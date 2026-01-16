const expressAsyncHandler = require("express-async-handler");
const GenericMethods = require("../../middlewares/GenericMethods");
const {
  Groups,
  UserGroups,
  User,
  Roles,
  DelegateUser,
} = require("../../models");
const { Op, literal } = require("sequelize/dist");
const include = [
  {
    model: Roles,
    as: "user_role",
    attributes: [
      ["role_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: User,
    as: "users",
    through: { attributes: [] },
    attributes: [
      [
        literal("CONCAT([users].[ad_logon_name],' (',[users].[email],')')"),
        "label",
      ],
      ["uuid", "value"],
    ],
  },
];
/////Get Groups ////
exports.getAllGroups = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    Groups,
    {
      where: { active: true },
      include,
    },
    res
  );
});
//////Create Groups////
exports.createGroups = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  if (req.body.user_role_id) {
    const role = await Groups.findOne({
      where: { user_role_id: req.body.user_role_id },
    });
    if (role) {
      return res.status(400).json({
        success: false,
        msg: `Group with this role already exist`,
      });
    }
  }
  req.body.created_by = req.user.uuid;
  const msg = "Group created successfully";
  const group = await Groups.create({ ...req.body }, { user: req.user });
  res.status(201).json({
    success: true,
    msg,
  });

  const groupData = req.body.user_ids.split(",").map((user) => {
    return { user_id: user, group_id: group.uuid };
  });
  if (groupData.length > 0 && req.body.user_ids.length > 0) {
    await UserGroups.bulkCreate(groupData);
  }
});
/////Update Groups///
exports.updateGroups = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const group = await Groups.findOne({
    where: {
      uuid,
    },
  });
  if (!group) {
    return res.status(404).json({
      success: false,
      msg: `There is no group for uuid:${uuid}`,
    });
  }

  if (!group.user_ids) {
    const assignUserGroups = await UserGroups.findAll({
      where: {
        group_id: uuid,
      },
    });

    group.user_ids = assignUserGroups.map((item) => item.user_id).join(",");
  }

  if (req.body.user_role_id && group.user_role_id !== req.body.user_role_id) {
    const role = await Groups.findOne({
      where: { user_role_id: req.body.user_role_id },
    });
    if (role) {
      return res.status(400).json({
        success: false,
        msg: `Group with this role already exist`,
      });
    }
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found !`,
    });
  }

  let removedUsers = group.user_ids
    .split(",")
    .filter((item) => !req.body.user_ids.split(",").includes(item));

  let addedUsers = req.body.user_ids
    .split(",")
    .filter((item) => !group.user_ids.split(",").includes(item));

  const delegations = await DelegateUser.findAll({
    where: {
      active: true,
      [Op.or]: [
        {
          from_user_id: [...removedUsers, ...addedUsers],
        },
        {
          to_user_id: removedUsers,
        },
      ],
    },
    distinct: true,
    order: [["created_at", "DESC"]],
    include: [
      { model: User, attributes: ["ad_logon_name"], as: "delegatedFrom" },
      { model: User, attributes: ["ad_logon_name"], as: "delegatedTo" },
    ],
  });

  if (delegations && delegations.length) {
    throw res.status(400).json({
      success: false,
      msg: "Cannot update group as there are some active delegations for users of this group.",
    });
  }

  req.body.updated_by = req.user.uuid;

  await UserGroups.destroy({
    where: {
      group_id: uuid,
    },
  });
  const groupData = req.body.user_ids.split(",").map((user) => {
    return { user_id: user, group_id: group.uuid };
  });

  if (groupData.length > 0 && req.body.user_ids.length > 0) {
    await UserGroups.bulkCreate(groupData);
  }

  const msg = "Group updated successfully";

  return await GenericMethods.UpdateData(
    Groups,
    req,
    {
      where: {
        uuid,
      },
    },
    res,
    msg
  );
});

exports.deleteGroup = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const group = await Groups.findOne({
    where: {
      uuid,
    },
  });

  if (!group) {
    return res.status(401).json({
      success: false,
      msg: `There is no Group with uuid:${uuid}`,
    });
  }
  await UserGroups.destroy({
    where: {
      group_id: group.uuid,
    },
  });
  await group.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Group deleted successfully ",
  });
});
