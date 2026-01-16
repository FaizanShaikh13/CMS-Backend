const expressAsyncHandler = require("express-async-handler");

const {
  User,
  Roles,
  UserPermissions,
  Permissions,
  UserRole,
} = require("../models");

exports.verifyUser = expressAsyncHandler(async (req, res, next) => {
  const ad = require("../config/ADConnection");

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      msg: `Please provide both Email & Password!`,
    });
  }

  let user = await User.findOne({
    where: {
      email,
    },
  });

  req.user = user;
  next();

  // await ad.authenticate(email, password,async function (err, auth) {
  //   if (err) {
  //     return res.status(400).json({
  //       success: false,
  //       msg: "Authentication Failed!",
  //     });
  //   }

  //   if (auth) {
  //     let newUserCreated = false;
  //     let user = await User.findOne({
  //       where: {
  //         email,
  //       },
  //     });
  //     if (!user) {
  //       var query = "(|(mail=" + email + ")(userPrincipalName=" + email + "))";
  //       var ad_user;
  //       await ad.findUsers(query, true, function async(err, users) {
  //         if (err) {
  //           console.log("ERRORS: " + JSON.stringify(err));
  //           //return;
  //         }

  //         if (!users || users.length == 0) {
  //           console.log("No users found.");
  //         } else {
  //           ad_user = users[0];
  //         }
  //       });
  //       console.log(ad_user);
  //       const role = await Roles.findOne({
  //         where: {
  //           role_name: "Requester",
  //         },
  //       });
  //       const permission = await Permissions.findAll();
  //       let userData = {
  //         email: ad_user.mail ?? ad_user.userPrincipalName,
  //         ad_logon_name: ad_user.displayName,
  //       };
  //       const user = await User.create(userData,{user:userData});
  //       user.roles = role.uuid;
  //       user.is_Requester = true;
  //       user.save();
  //       await UserRole.create({ user_id: user.uuid, role_id: role.uuid });
  //       const permissionData = permission.map((permission) => {
  //         return { user_id: user.uuid, permission_id: permission.uuid };
  //       });
  //       await UserPermissions.bulkCreate(permissionData);
  //       newUserCreated = true;
  //     }
  //     if (newUserCreated) {
  //       user = await User.findOne({
  //         where: {
  //           email,
  //         },
  //       });
  //     }
  //     req.user = user;
  //     next();
  //   } else {
  //     return res.status(400).json({
  //       success: false,
  //       msg: "Authentication Failed!",
  //     });
  //   }
  // });
});
