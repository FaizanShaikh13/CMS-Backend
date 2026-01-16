const expressAsyncHandler = require("express-async-handler");
const GenericMethods = require("../../middlewares/GenericMethods");
const { DevelopmentStatus } = require("../../models");

exports.getAllDevelopmentStatus = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  query.where = {
    active: true,
  };
  return await GenericMethods.GetAllData(DevelopmentStatus, query, res, [
    ["development_status", "ASC"],
  ]);
});
/////create development status///
exports.createDevelopmentStatus = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  req.body.created_by = req.user.uuid;

  await DevelopmentStatus.create(req.body, { user: req.user });
  return res.status(201).json({
    success: true,
    msg: "Status created successfully",
  });

  //   const msg = "Status created successfully";
  //   return await GenericMethods.CreateData(DevelopmentStatus, req, res, msg);
});
/////update development status /////
exports.updateDevelopmentStatus = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const developmentstatus = await DevelopmentStatus.findOne({
    where: {
      uuid,
    },
  });
  if (!developmentstatus) {
    return res.status(404).json({
      success: false,
      msg: `There is no status for uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  req.body.updated_by = req.user.uuid;
  await developmentstatus.update(req.body, { user: req.user });
  return res.status(202).json({
    success: true,
    msg: " Status updated successfully",
  });
});
//////Delete Location////

exports.deleteDevelopmentStatus = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const developmentstatus = await DevelopmentStatus.findOne({
    where: {
      uuid,
    },
  });

  await developmentstatus.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Status deleted successfully ",
  });
});
