const expressAsyncHandler = require("express-async-handler");
const GenericMethods = require("../../middlewares/GenericMethods");
const {
  BusinessProcessGroups,
  BusinessProcessGroupUsers,
  User,
  DelegateUser,
} = require("../../models");
const { Op, literal } = require("sequelize/dist");
const include = [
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
/////Get Business Process Groups ////
exports.getAllBusinessProcessGroups = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    BusinessProcessGroups,
    {
      where: { active: true },
      include,
    },
    res
  );
});
//////Create Business Process Groups////
exports.createBusinessProcessGroup = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Business process group created successfully";

  const group = await BusinessProcessGroups.create(
    { ...req.body, user_ids: req.body.user_ids.join(",") },
    { user: req.user }
  );
  const groupData = req.body.user_ids.map((user) => {
    return { user_id: user, business_process_group_id: group.uuid };
  });
  if (groupData.length > 0 && req.body.user_ids.length > 0) {
    await BusinessProcessGroupUsers.bulkCreate(groupData);
  }
  res.status(201).json({
    success: true,
    msg,
  });
});
/////Update Business Process Groups///
exports.updateBusinessProcessGroup = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const group = await BusinessProcessGroups.findOne({
    where: {
      uuid,
    },
  });
  if (!group) {
    return res.status(404).json({
      success: false,
      msg: `There is no Business Process group for uuid:${uuid}`,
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
    const assignUserGroups = await BusinessProcessGroupUsers.findAll({
      where: {
        business_process_group_id: uuid,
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

  await BusinessProcessGroupUsers.destroy({
    where: {
      business_process_group_id: uuid,
    },
  });
  const groupData = req.body.user_ids.map((user) => {
    return { user_id: user, business_process_group_id: group.uuid };
  });

  if (groupData.length > 0 && req.body.user_ids.length > 0) {
    await BusinessProcessGroupUsers.bulkCreate(groupData);
  }

  const msg = "Business Process Group updated successfully";
  req.body = { ...req.body, user_ids: req.body.user_ids.join(",") };
  return await GenericMethods.UpdateData(
    BusinessProcessGroups,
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

exports.deleteBusinessProcessGroup = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const group = await BusinessProcessGroups.findOne({
    where: {
      uuid,
    },
  });

  if (!group) {
    return res.status(401).json({
      success: false,
      msg: `There is no Business Process Group with uuid:${uuid}`,
    });
  }
  await BusinessProcessGroupUsers.destroy({
    where: {
      business_process_group_id: uuid,
    },
  });
  await group.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Business Process Group deleted successfully ",
  });
});
