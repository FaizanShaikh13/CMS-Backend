const expressAsyncHandler = require("express-async-handler");
const { EffortRates } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");
const { Op } = require("sequelize");

///////create EffortRates/////

exports.createEffortRates = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  const EffortRate = await EffortRates.findAll();
  if (EffortRate.length) {
    return await GenericMethods.UpdateData(
      EffortRates,
      req,
      {
        where: {
          uuid: EffortRate[0]?.dataValues?.uuid,
        },
      },
      res,
      "Updated successfully"
    );
  }

  req.body.created_by = req.user.uuid;
  const msg = "Created successfully";
  return await GenericMethods.CreateData(EffortRates, req, res, msg);
});

exports.getEffortRates = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  return await GenericMethods.GetAllData(EffortRates, query, res);
});
