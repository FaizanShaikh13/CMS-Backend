const expressAsyncHandler = require("express-async-handler");
const { ApprovalLogs, User, Statuses } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { Op } = require("sequelize");
//////get all Approval logs///
const include = [
  {
    model: User,
    as: "requester",
    attributes: [
      ["ad_logon_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: User,
    as: "on_behalf_of_user",
    attributes: [
      ["ad_logon_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: User,
    as: "it_responsible",
    attributes: [
      ["ad_logon_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: User,
    as: "process_expert",
    attributes: [
      ["ad_logon_name", "label"],
      ["uuid", "value"],
    ],
  },
  {
    model: User,
    as: "assigned_to_user",
    attributes: [
      ["ad_logon_name", "label"],
      ["uuid", "value"],
    ],
  },
];

exports.getAllApprovalLogs = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    ApprovalLogs,
    {
      where: { active: true },
    },
    res
  );
});

exports.getAllApprovalLogsOfGxP = expressAsyncHandler(async (req, res) => {
  const status = await Statuses.findOne({
    where: {
      order: req.query.t_status_id,
    },
  });
  req.query.t_status_id = status.uuid;
  const data = await ApprovalLogs.findOne({
    where: {
      active: true,
      ...req.query,
    },
    include,
    order: [["created_at", "DESC"]],
  });
  res.json({ success: false, data });
});

/////Create approval logs
exports.createApprovalLogs = expressAsyncHandler(async (req, res) => {
  req.body.created_by = req.user.uuid;
  req.body.approval_user_id = req.user.uuid;
  const msg = "Approval Logs created successfully";
  let rejected_status = null;
  if (typeof req.body.rejected_t_status_id !== 'undefined') {
    rejected_status = await Statuses.findOne({
      where: { order: req.body.rejected_t_status_id },
    });
  }
  req.body.rejected_t_status_id = rejected_status?.uuid;

  return await GenericMethods.CreateData(ApprovalLogs, req, res, msg);
});

/////Update Approval logs

exports.updateApprovalLogs = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const approvallogs = await ApprovalLogs.findOne({
    where: {
      uuid,
    },
  });
  if (!approvallogs) {
    return res.status(404).json({
      success: false,
      msg: `There is no Approval Logs for uuid:${uuid}`,
    });
  }
  req.body.updated_by = req.user.uuid;
  const msg = "Approval Logs updated successfully";
  return await GenericMethods.UpdateData(
    ApprovalLogs,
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

//get approval logs of quality manaegement
exports.getApprovalLogsOfQMA = expressAsyncHandler(async (req, res) => {
  const data = await ApprovalLogs.findAll({
    where: {
      "t_change_request_id": req.params.uuid,
      "comment": {
        [Op.ne]: "",
      },
      "$approval_status.order$": {
        [Op.lt]: 15,
      },
    },
    order: [["created_at", "ASC"]],
    include: [
      {
        model: User,
        as: "approval_created_by",
        attributes: [["ad_logon_name", "label"]],
      },
      {
        model: Statuses,
        as: "approval_status",
        attributes: [["status_name", "label"], "order"],
      },
    ],
  });
  res.json({ success: true, data });
});
//get approval logs of quality manaegement
exports.getCommentsOfStep = expressAsyncHandler(async (req, res) => {
  const data = await ApprovalLogs.findAll({
    where: {
      t_change_request_id: req.query.t_change_request_id,
      comment: {
        [Op.ne]: "",
      },
      // [Op.or]: {
      //   "$approval_status.order$": req.query.t_status_id,
      //   "$rejection_status.order$": req.query.t_status_id,
      // },
    },
    order: [["created_at", "DESC"]],
    include: [
      {
        model: User,
        as: "approval_created_by",
        attributes: [["ad_logon_name", "label"]],
      },
      {
        model: Statuses,
        as: "approval_status",
        attributes: [["status_name", "label"], "order"],
      },
      {
        model: Statuses,
        as: "rejection_status",
        attributes: [["status_name", "label"], "order"],
      },
    ],
  });
  res.json({ success: true, data });
});

////Delete Approval Logs

exports.deleteApprovalLogs = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const approvallogs = await ApprovalLogs.findOne({
    where: {
      uuid,
    },
  });

  if (!approvallogs) {
    return res.status(401).json({
      success: false,
      msg: `There is no approval logs with uuid:${uuid}`,
    });
  }
  await ApprovalLogs.destroy({ where: { uuid } });
  return res.status(204).json({
    success: true,
    msg: "Approval Logs deleted successfully ",
  });
});
