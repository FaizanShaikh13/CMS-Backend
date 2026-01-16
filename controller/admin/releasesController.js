const expressAsyncHandler = require("express-async-handler");
const { Releases, ChangeRequests } = require("../../models");
const { getIsInUse } = require("../authController");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");

//////get all validations///

exports.getAllReleases = expressAsyncHandler(async (req, res) => {
  console.log("called", req.query);
  let where = { active: true };
  if (req.query.all === "true") {
    where = {};
  } else if (req.query.active === "false") {
    where = { active: false };
  }
  return await GenericMethods.GetAllData(
    Releases,
    {
      where,
      // where: { active: Boolean(req.query.active) },
    },
    res,
    [["release_name", "ASC"]]
  );
});

//////create Releases////

exports.createReleases = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "CR to Release created successfully";
  return await GenericMethods.CreateData(Releases, req, res, msg);
});

///////Update Releases

exports.updateReleases = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const releases = await Releases.findOne({
    where: {
      uuid,
    },
  });
  if (!releases) {
    return res.status(404).json({
      success: false,
      msg: `There is no Releases for uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  releases.updated_by = req.user.uuid;

  releases.release_name = req.body.release_name;
  releases.active = req.body.active;

  await releases.update(req.body, { user: req.user });
  return res.status(202).json({
    success: true,
    msg: "CR to Release updated successfully",
  });
});

/////Delete Releases

exports.deleteReleases = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const releases = await Releases.findOne({
    where: {
      uuid,
    },
    include: [
      {
        model: ChangeRequests,
        as: "release_assign",
        attributes: ["request_code"],
      },
    ],
  });

  if (!releases) {
    return res.status(401).json({
      success: false,
      msg: `There is no releases area with uuid:${uuid}`,
    });
  }
  if (releases.release_assign.length >= 1) {
    return await getCsvOfConflicts(
      releases.release_assign,
      "Releases Conflict",
      "request_code",
      "Request Code",
      res,
      "The Releases you are trying to delete is assigned to some Change. Please first remove it and delete."
    );
  }

  await releases.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "CR to Release deleted successfully ",
  });
});
