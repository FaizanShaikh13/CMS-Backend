const { Roles } = require("../models");

exports.getRolesObj = async () => {
  const roles = await Roles.findAll();

  if (!roles) {
    return {};
  }

  let result;
  roles.map((role) => {
    result = {
      ...result,
      [role.uuid]: `is ${role.role_name}`.replace(/ /g, "_"),
    };
  });
  return result;
};
