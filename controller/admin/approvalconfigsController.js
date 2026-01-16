const expressAsyncHandler = require("express-async-handler");
const { ApprovalConfigs, SystemLandscape } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
//////get all Approval Configs///

exports.getAllApprovalConfigs = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    ApprovalConfigs,
    {
      where: { active: true },
    },
    res
  );
});

//////Create Approval Configs/////

exports.createApprovalConfig = expressAsyncHandler(async (req, res) => {
  req.body.created_by = req.user.uuid;
  const msg = "Approval config created successfully";
  return await GenericMethods.CreateData(ApprovalConfigs, req, res, msg);
});

//////Update approval configs////

exports.updateApprovalConfig = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const approvalconfigs = await ApprovalConfigs.findOne({
    where: {
      uuid,
    },
  });
  if (!approvalconfigs) {
    return res.status(404).json({
      success: false,
      msg: `There is no approval config area for uuid:${uuid}`,
    });
  }
  req.body.updated_by = req.user.uuid;
  const msg = "Approval configs updated successfully";
  return await GenericMethods.UpdateData(
    ApprovalConfigs,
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

/////Delete Approval Config

exports.deleteApprovalConfig = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const approvalconfigs = await ApprovalConfigs.findOne({
    where: {
      uuid,
    },
  });

  if (!approvalconfigs) {
    return res.status(401).json({
      success: false,
      msg: `There is no approval config with uuid:${uuid}`,
    });
  }
  await ApprovalConfigs.destroy({ where: { uuid } });
  return res.status(204).json({
    success: true,
    msg: "Approval config deleted successfully ",
  });
});
