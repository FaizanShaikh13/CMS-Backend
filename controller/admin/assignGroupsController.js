const expressAsyncHandler = require("express-async-handler");
const { Op, literal } = require("sequelize");
const GenericMethods = require("../../middlewares/GenericMethods");
const {
  AssignGroups,
  AssignUserGroups,
  User,
  Roles,
  DelegateUser,
} = require("../../models");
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
/////Get AssignGroups ////
exports.getAllAssignToGroups = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    AssignGroups,
    {
      where: { active: true },
      include,
    },
    res,
    [["group_name", "ASC"]]
  );
});
//////Create AssignGroups////
exports.createAssignToGroups = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Assign To Groups created successfully";
  const group = await AssignGroups.create(
    { ...req.body, user_ids: req.body.user_ids.join(",") },
    { user: req.user }
  );
  const groupData = req.body.user_ids.map((user) => {
    return { user_id: user, assign_group_id: group.uuid };
  });
  if (groupData.length > 0 && req.body.user_ids.length > 0) {
    await AssignUserGroups.bulkCreate(groupData);
  }

  res.status(201).json({
    success: true,
    msg,
  });
});
/////Update Assign To Groups///
exports.updateAssignToGroups = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const group = await AssignGroups.findOne({
    where: {
      uuid,
    },
  });
  if (!group) {
    return res.status(404).json({
      success: false,
      msg: `There is no Assign To group for uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found !`,
    });
  }

  req.body.updated_by = req.user.uuid;

  if (!group.user_ids) {
    const assignUserGroups = await AssignUserGroups.findAll({
      where: {
        assign_group_id: group.uuid,
      },
    });

    group.user_ids = assignUserGroups.map((item) => item.user_id).join(",");
  }

  let removedUsers = group.user_ids
    .split(",")
    .filter((item) => !req.body.user_ids.includes(item));

  let addedUsers = req.body.user_ids.filter(
    (item) => !group.user_ids.split(",").includes(item)
  );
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

  await AssignUserGroups.destroy({
    where: {
      assign_group_id: uuid,
    },
  });
  const groupData = req.body.user_ids.map((user) => {
    return { user_id: user, assign_group_id: group.uuid };
  });

  if (groupData.length > 0 && req.body.user_ids.length > 0) {
    await AssignUserGroups.bulkCreate(groupData);
  }

  const msg = "Assign To Group updated successfully";
  req.body = { ...req.body, user_ids: req.body.user_ids.join(",") };
  return await GenericMethods.UpdateData(
    AssignGroups,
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

exports.deleteAssignToGroup = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const group = await AssignGroups.findOne({
    where: {
      uuid,
    },
  });

  if (!group) {
    return res.status(401).json({
      success: false,
      msg: `There is no Assign To Group with uuid:${uuid}`,
    });
  }

  await AssignUserGroups.destroy({
    where: {
      assign_group_id: group.uuid,
    },
  });
  await group.destroy({
    user: req.user,
  });
  return res.status(204).json({
    success: true,
    msg: "Assign To Group deleted successfully ",
  });
});

exports.getAssignToGroups = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    AssignGroups,
    {
      where: { active: true },
      logging: true,
      attributes: [
        ["group_name", "label"],
        ["uuid", "value"],
      ],
      include: {
        model: User,
        as: "users",
        through: { attributes: [] },
        attributes: [
          [
            literal("CONCAT([users].[ad_logon_name],' (',[users].[email],')')"),
            "label",
          ],
          ["uuid", "value"],
          "is_guest",
          "active",
        ],
        where: {
          active: true,
          is_guest: {
            [Op.or]: {
              [Op.is]: null,
              [Op.eq]: false,
            },
          },
        },
        // required: true,
      },
    },
    res,
    [
      ["group_name", "ASC"],
      [{ model: User, as: "users" }, "ad_logon_name", "ASC"],
    ]
  );
});
