const expressAsyncHandler = require("express-async-handler");

const {
  User,
  Roles,
  UserPermissions,
  Permissions,
  UserRole,
} = require("../models");

const https = require("https");

const httprequest = (options) => {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        if (res.statusCode == 401) {
          return reject(new Error("Unauthorized User!"));
        }
        return reject(new Error("statusCode=" + res.statusCode));
      }
      var body = [];
      res.on("data", function (chunk) {
        body.push(chunk);
      });
      res.on("end", function () {
        try {
          body = JSON.parse(Buffer.concat(body).toString());
        } catch (e) {
          reject(e);
        }
        resolve(body);
      });
    });
    req.on("error", (e) => {
      reject(e.message);
    });
    req.end();
  });
};

exports.verifyUser = expressAsyncHandler(async (req, res, next) => {
  const ad = require("../config/ADConnection");
  let user = null;
  const { email, msalSessions } = req.body;
  if (process.env.APP_ENVIRONMENT == "production") {
    if (!msalSessions.length) {
      return res.status(400).json({
        success: false,
        msg: `Invalid User!`,
      });
    }
    var bearer = `Bearer ${msalSessions[0].accessToken}`;
    var options = {
      method: "GET",
      host: "graph.microsoft.com",
      path: "/v1.0/me",
      headers: {
        Authorization: bearer,
      },
    };
    var msalReturn;
    var msalRequest = await httprequest(options)
      .then((data) => {
        msalReturn = data;
        return data;
      })
      .catch(async () => {
        bearer = `Bearer ${msalSessions[1].accessToken}`;
        options.headers.Authorization = bearer;
        await httprequest(options).then((data) => {
          msalReturn = data;
          return data;
        });
      });
    if (!msalReturn) {
      return res.status(400).json({
        success: false,
        msg: `Invalid User!`,
      });
    }
    user = await User.findOne({
      where: {
        email: msalReturn.mail || msalReturn.userPrincipalName,
        // email: 'Arthur.Harb@medela.com',
        active: true,
      },
    });
    console.log(user);
  } else {
    if (!email) {
      return res.status(400).json({
        success: false,
        msg: `Invalid User!`,
      });
    }
    user = await User.findOne({
      where: {
        email,
        active: true,
      },
    });
    console.log(user);
  }

  if (!user) {
    user = await User.findOne({
      where: {
        is_guest: true,
      },
    });
  }

  req.user = user;
  next();
});
