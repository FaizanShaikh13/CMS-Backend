const expressAsyncHandler = require("express-async-handler");
const { User, Statuses } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { Op } = require("sequelize/dist");

/////Get statuses

exports.getAllStatus = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    Statuses,
    {
      where: { active: true, order: { [Op.gte]: 0 } },
    },
    res,
    req.query.alphabetical && [["status_name", "ASC"]]
  );
});

//////Create status//

exports.createStatus = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Status created successfully";
  return await GenericMethods.CreateData(Statuses, req, res, msg);
});

/////Update status/////

exports.updateStatus = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const status = await Statuses.findOne({
    where: {
      uuid,
    },
  });
  if (!status) {
    return res.status(404).json({
      success: false,
      msg: `There is no Statuses for uuid:${uuid}!`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.updated_by = req.user.uuid;
  const msg = "Status updated successfully";
  return await GenericMethods.UpdateData(
    Statuses,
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
