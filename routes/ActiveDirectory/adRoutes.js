const express = require("express");
const {
  getUsers,
  createUsers,
  getDeletedUsers,
} = require("../../controller/ActiveDirectory/adController");

const router = express.Router();
router.route("/").get(getUsers).post(createUsers);
router.route("/deleted").get(getDeletedUsers);
module.exports = router;
