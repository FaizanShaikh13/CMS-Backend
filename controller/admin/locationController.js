const expressAsyncHandler = require("express-async-handler");
const { Location, ChangeRequests } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { getCsvOfConflicts } = require("../../utils/getCSVofConflicts");
const { Op } = require("sequelize");
///////get locations//

exports.getLocations = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  return await GenericMethods.GetAllData(Location, query, res, [
    ["location_name", "asc"],
  ]);
});

///////create location//

exports.createLocations = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  const locationExists = await Location.findOne({
    where: {
      location_name: {
        [Op.like]: "%" + req.body.location_name.toLowerCase() + "%",
      },
    },
  });

  if (locationExists) {
    return res.status(403).json({
      success: false,
      msg: `"${req.body.location_name}" Scope already exists!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Scope created successfully";
  return await GenericMethods.CreateData(Location, req, res, msg);
});

///////Update Location///

exports.updateLocation = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const location = await Location.findOne({
    where: {
      uuid,
    },
  });
  if (!location) {
    return res.status(404).json({
      success: false,
      msg: `There is no Scope for uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  location.updated_by = req.user.uuid;
  location.location_name = req.body.location_name;
  await location.update(
    {
      updated_by: req.user.uuid,
      location_name: req.body.location_name,
    },
    { user: req.user }
  );
  return res.status(202).json({
    success: true,
    msg: " Scope updated successfully",
  });
});

//////Delete Location////

exports.deleteLocation = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const location = await Location.findOne({
    where: {
      uuid,
    },
    include: [
      {
        model: ChangeRequests,
        as: "location_changes",
        attributes: ["request_code"],
      },
    ],
  });

  if (location.location_changes.length >= 1) {
    return await getCsvOfConflicts(
      location.location_changes,
      "User Location Conflicts",
      "request_code",
      "Request Code",
      res,
      "The Scope you are trying to delete is assigned to some Change. Please first remove it and delete."
    );
  }

  await location.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Scope deleted successfully ",
  });
});
