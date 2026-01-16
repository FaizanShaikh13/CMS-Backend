const express = require("express");
const {
  getAllPermissions,
  createPermissions,
  updatePermission,
} = require("../../controller/admin/prmissionsController");
const {
  deletePermission,
} = require("../../controller/admin/prmissionsController");

const router = express.Router();

router.route("/").get(getAllPermissions).post(createPermissions);
router.route("/:uuid").put(updatePermission).delete(deletePermission);

module.exports = router;
