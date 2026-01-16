const jwt = require("jsonwebtoken");
const expressAsyncHandler = require("express-async-handler");
const {
  User,
  Roles,
  AssignGroups,
  DelegateUser,
  BuisnessProcessRole,
  Groups
} = require("../models");
const colors = require("colors");
// Protect routes
exports.protect = expressAsyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(" ")[1];
    // Set token from cookie
  }
  // Make sure token exists
  if (!token) {
    return res.status(401).json("Not authorized to access this route");
  }

  var include = [
    {
      model: Roles,
      as: "user_roles",
      attributes: [
        ["role_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: AssignGroups,
      as: "assign_groups",
      attributes: ["uuid"],
    },
    {
      model: DelegateUser,
      as: "delegatedToMe",
      where: {
        active: true,
      },
      required: false,
    },
    {
      model: BuisnessProcessRole,
      as: "buisnessProcessRoles",
      through: { attributes: [] },
      attributes: [
        ["role_name", "label"],
        ["uuid", "value"],
      ],
    },
    {
      model: Groups,
      as: "user_groups",
      through: { attributes: [] },
      attributes: [
        ["group_name", "label"],
        ["uuid", "value"],
      ],
      include: [
        {
          model: Roles,
          as: "user_role",
          attributes: [
            ["role_name", "label"],
            ["uuid", "value"],
          ],
          required: false
        } 
      ]
    },
  ];

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findOne({
      where: {
        uuid: decoded.id,
      },
      include,
    });

    if (!req.user) {
      return res.status(404).json({
        success: false,
        msg: `user not found!`,
      });
    }
    next();
  } catch (err) {
    console.log(err);
    return res.status(401).json("Not authorized to access this route");
  }
});
