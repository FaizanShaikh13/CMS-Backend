const express = require("express");
const {
  getAllSystemHelpText,
  createSystemHelpText,
  updateSystemHelpText,
  getSystemHelpTextsByOrder,
} = require("../../controller/admin/systemHelpTextController");

const router = express.Router();
router.route("/").get(getAllSystemHelpText).post(createSystemHelpText);
router.route("/by-order").get(getSystemHelpTextsByOrder);
router.route("/:uuid").put(updateSystemHelpText);

module.exports = router;
