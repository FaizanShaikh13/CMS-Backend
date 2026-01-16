const expressAsyncHandler = require("express-async-handler");
const { User, Roles } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");

//////get all roles///

exports.getAllRoles = expressAsyncHandler(async (req, res) => {
  return await GenericMethods.GetAllData(
    Roles,
    {
      where: { active: true },
    },
    res
  );
});

//////create role////

exports.createRole = expressAsyncHandler(async (req, res) => {
  req.body = {
    role_name: req.body.role_name,
    created_by: req.user.uuid,
  };
  return await GenericMethods.CreateData(
    Roles,
    req,
    res,
    "Roles created successfully"
  );
});

/////update roles////

exports.updateRole = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const role = await Roles.findOne({
    where: {
      uuid,
    },
  });
  if (!role) {
    return res.status(404).json({
      success: false,
      msg: `There is no role for uuid:${uuid}`,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found !`,
    });
  }

  req.body.updated_by = req.user.uuid;
  const msg = "Role updated successfully";
  return await GenericMethods.UpdateData(
    Roles,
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
