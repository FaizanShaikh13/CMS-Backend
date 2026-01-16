const colors = require("colors");
const fs = require("fs");
const expressAsyncHandler = require("express-async-handler");
const ad = require("../../config/ADConnection");
const { User } = require("../../models");
const {
  GetSingleData,
  GetAllData,
} = require("../../middlewares/GenericMethods");

exports.createUsers = expressAsyncHandler(async (req, res) => {
  let users = [];
  ad.findUsers("cn=*", true, function (err, users) {
    if (err) {
      console.log("ERROR: ", err);
      return;
    }

    if (!users || users.length == 0) console.log("No users found.");
    else {
      //   await asyncForEach(JSON.parse(data), async (item) => {
      //     const user = await GetSingleData(User, {
      //       where: { email: item.mail },
      //     });
      //     if (!user)
      //       users.push({
      //         ad_logon_name: item.displayName,
      //         email: item.mail,
      //       });
      //   });
      //   await User.bulkCreate(users,{ user: req.user });

      res.json({
        success: true,
        msg: "Users created Sucessfully",
        data: users,
      });
    }
  });
});
exports.getUsers = expressAsyncHandler(async (req, res) => {
  let ad_users = [];
  var groupName = process.env.AD_GROUP_NAME;

  const db_users = await User.findAll({
    where: {
      active: 1,
    },
    attributes: ["email"],
    raw: true,
  }).then(function (users) {
    return users.map(function (user) {
      return user.email;
    });
  });

  var query = `(memberof=CN=${groupName},OU=Change Management,OU=Applications,OU=Global,DC=medeint,DC=net)`;
  var findUserAdGroup = await new Promise((resolve, reject) => {
    ad.findUsers(query, false, async function (err, users) {
      if (err) {
        console.log("ERRORS: " + JSON.stringify(err));
        resolve("Main User Find Error");
      }
      if (!users || users.length == 0) {
        resolve("No users found.");
      } else {
        await asyncForEach(users, (item) => {
          let email = item.mail || item.userPrincipalName;
          if (email) {
            if (!db_users.includes(email)) {
              ad_users.push({
                ad_logon_name: item.displayName,
                email,
              });
            }
          }
        });
        res.json({
          success: true,
          data: ad_users,
        });
        resolve("Users found.");
      }
    });
  });

  // await ad.getUsersForGroup(attributes, groupName, async function (err, users) {
  //   if (err) {
  //     console.log("ERROR: " + JSON.stringify(err));
  //     return;
  //   }

  //   if (!users) console.log("Group: " + groupName + " not found.");
  //   else {
  //     await asyncForEach(users, (item) => {
  //       let email = item.mail || item.userPrincipalName;
  //       if (email) {
  //         if (!db_users.includes(email)) {
  //           ad_users.push({
  //             ad_logon_name: item.displayName,
  //             email,
  //           });
  //         }
  //       }
  //     });
  //     res.json({
  //       success: true,
  //       data: ad_users,
  //     });
  //   }
  // });
});

exports.getDeletedUsers = expressAsyncHandler(async (req, res) => {
  let ad_deleted_users = [];
  let activeAdUsers = [];
  var groupName = process.env.AD_GROUP_NAME;

  const db_users = await User.findAll({
    where: {
      active: 1,
    },
    attributes: ["email", "ad_logon_name", "is_guest"],
    raw: true,
  }).then(function (users) {
    return users
      .filter((user) => !user.is_guest)
      .map(function (user) {
        return { email: user.email, ad_logon_name: user.ad_logon_name };
      });
  });

  var query = `(memberof=CN=${groupName},OU=Change Management,OU=Applications,OU=Global,DC=medeint,DC=net)`;
  var findUserAdGroup = await new Promise((resolve, reject) => {
    ad.findUsers(query, false, async function (err, users) {
      if (err) {
        console.log("ERRORS: " + JSON.stringify(err));
        resolve("Main User Find Error");
      }
      if (!users || users.length == 0) {
        resolve("No users found.");
      } else {
        let activeAdUsers = [];
        await asyncForEach(users, (item) => {
          let email = item.mail || item.userPrincipalName;
          if (email) {
            activeAdUsers.push(email);
          }
        });
        await asyncForEach(db_users, (item) => {
          if (
            !activeAdUsers.includes(item.email) &&
            item.email !== process.env.AD_USER
          ) {
            ad_deleted_users.push({
              ad_logon_name: item.ad_logon_name,
              email: item.email,
            });
          }
        });
        console.log(ad_deleted_users);
        res.json({
          success: true,
          data: ad_deleted_users,
        });
        resolve("Users found.");
      }
    });
  });

  // await ad.getUsersForGroup(groupName, async function (err, users) {
  //   if (err) {
  //     console.log("ERROR: " + JSON.stringify(err));
  //     return;
  //   }

  //   if (!users) console.log("Group: " + groupName + " not found.");
  //   else {
  //     let activeAdUsers = []
  //     await asyncForEach(users, (item) => {
  //       let email = item.mail || item.userPrincipalName;
  //       if (email) {
  //         activeAdUsers.push(email);
  //       }
  //     });
  //     await asyncForEach(db_users, (item) => {
  //         if (!activeAdUsers.includes(item.email) && item.email !== process.env.AD_USER) {
  //           ad_deleted_users.push({
  //             ad_logon_name: item.ad_logon_name,
  //             email: item.email,
  //           });
  //         }
  //     });
  //     console.log(ad_deleted_users)
  //     res.json({
  //       success: true,
  //       data: ad_deleted_users,
  //     });
  //   }
  // });
});
async function asyncForEach(array, callback) {
  for (let index = 0; index < array.length; index++) {
    await callback(array[index], index, array);
  }
}
