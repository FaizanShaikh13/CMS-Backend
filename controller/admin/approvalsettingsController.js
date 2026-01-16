const expressAsyncHandler = require("express-async-handler");
const { ApprovalSettings } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");

//////get all Approval settings///

exports.getAllApprovalSettings = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    ApprovalSettings,
    {
      where: { active: true },
    },
    res
  );
});

/////Create Approval settings

exports.createApprovalSettings = expressAsyncHandler(async (req, res) => {
  const { t_approval_log_id, t_approval_config_id, config_value } = req.body;
  req.body.created_by = req.user.uuid;
  const msg = "Approval settings created successfully";
  return await GenericMethods.CreateData(ApprovalSettings, req, res, msg);
});

/////Update Approval Settings

exports.updateApprovalSettings = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const approvalsettings = await ApprovalSettings.findOne({
    where: {
      uuid,
    },
  });
  if (!approvalsettings) {
    return res.status(404).json({
      success: false,
      msg: `There is no approval settings for uuid:${uuid}`,
    });
  }
  req.body.updated_by = req.user.uuid;
  const msg = "Approval Settings updated successfully";
  return await GenericMethods.UpdateData(
    ApprovalSettings,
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

////Delete Approval Settings

exports.deleteApprovalSettings = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const approvalsettings = await ApprovalSettings.findOne({
    where: {
      uuid,
    },
  });

  if (!approvalsettings) {
    return res.status(401).json({
      success: false,
      msg: `There is no approval settings with uuid:${uuid}`,
    });
  }
  await ApprovalSettings.destroy({ where: { uuid } });
  return res.status(204).json({
    success: true,
    msg: "Approval Settings deleted successfully ",
  });
});
