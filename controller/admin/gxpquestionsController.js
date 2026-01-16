const expressAsyncHandler = require("express-async-handler");
const { User, GxpQuestions } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");

//////get all GxpQuestions///

exports.getAllGxpQuestions = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  query.limit = parseInt(query.limit, 10) || null;
  query.page = parseInt(query.page, 10) + 1 || 1;
  query.offset = query.limit * (query.page - 1);

  let where = {};
  if (query.isDeleted) {
    where.isDeleted = false;
  }

  return await GenericMethods.GetAllData(
    GxpQuestions,
    { ...query, where },
    res,
    [["created_at", "ASC"]]
  );
});

/////create GxpQuestions//////

exports.createGxpQuestions = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Gxp Question created successfully";
  return await GenericMethods.CreateData(GxpQuestions, req, res, msg);
});

/////Update Gxp/////////

exports.updateGxpQuestion = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const gxpquestion = await GxpQuestions.findOne({
    where: {
      uuid,
    },
  });
  if (!gxpquestion) {
    return res.status(404).json({
      success: false,
      msg: `There is no gxp question for uuid:${uuid}!`,
    });
  }

  gxpquestion.updated_by = req.user.uuid;

  await gxpquestion.update(req.body, { user: req.user });
  // await gxpquestion.save();
  return res.status(202).json({
    success: true,
    msg: "Gxp Questions updated successfully",
  });
});

/////Delete status//

exports.deleteGxpQuestion = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const gxpquestions = await GxpQuestions.findOne({
    where: {
      uuid,
    },
  });

  if (!gxpquestions) {
    return res.status(401).json({
      success: false,
      msg: `There is no gxp question with uuid:${uuid}!`,
    });
  }
  await gxpquestions.update({ isDeleted: true, active: false }, { user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Gxp Question deleted successfully ",
  });
});
