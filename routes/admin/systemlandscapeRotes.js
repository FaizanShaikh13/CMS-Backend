const express = require("express");
const {
  createSystemLandscape,
  getSystemLandscape,
} = require("../../controller/admin/systemlandscapeController");

const router = express.Router();
router.route("/").get(getSystemLandscape).post(createSystemLandscape);

module.exports = router;
