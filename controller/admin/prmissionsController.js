const expressAsyncHandler = require("express-async-handler");
const { Permissions, User } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");

//////Get all group permissions

exports.getAllPermissions = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    Permissions,
    {
      where: { active: true },
    },
    res
  );
});

/////Create group permission///

exports.createPermissions = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Group Permissions created successfully";
  return await GenericMethods.CreateData(Permissions, req, res, msg);
});

/////Update group permission

exports.updatePermission = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  let Permission = await Permissions.findOne({
    where: {
      uuid,
    },
  });
  if (!Permission) {
    return res.status(401).json({
      success: false,
      msg: `There is no Group Permission with uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.updated_by = req.user.uuid;

  Permission.permission_name = req.body.permission_name;

  await Permission.save();

  return res.status(202).json({
    success: true,
    msg: "Group Permissions sucessfully updated",
  });
});

////Delete group permission

exports.deletePermission = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const Permission = await Permissions.findOne({
    where: {
      uuid,
    },
  });

  if (!Permission) {
    return res.status(401).json({
      success: false,
      msg: `There is no group Permission with uuid:${uuid}`,
    });
  }

  await Permission.destroy();

  return res.status(204).json({
    success: true,
    msg: "Role deleted successfully ",
  });
});
