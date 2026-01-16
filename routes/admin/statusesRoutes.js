const express = require("express");
const {
  getAllStatus,
  createStatus,
  updateStatus,
} = require("../../controller/admin/statusesController");

const router = express.Router();
router.route("/").get(getAllStatus).post(createStatus);
router.route("/:uuid").put(updateStatus);

module.exports = router;
