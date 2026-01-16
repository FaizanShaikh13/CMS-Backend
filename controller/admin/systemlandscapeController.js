const expressAsyncHandler = require("express-async-handler");
const { SystemLandscape } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");

exports.getSystemLandscape = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    SystemLandscape,
    {
      where: { active: true },
    },
    res
  );
});

exports.createSystemLandscape = expressAsyncHandler(async (req, res) => {
  req.body.created_by = req.user.uuid;
  const msg = "System Landscape created successfully";
  return await GenericMethods.CreateData(SystemLandscape, req, res, msg);
});
