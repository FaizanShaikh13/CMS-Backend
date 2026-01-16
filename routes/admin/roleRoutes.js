const express = require("express");
const {
  getAllRoles,
  createRole,
  updateRole,
  deleteRole,
} = require("../../controller/admin/rolesController");

const router = express.Router();

router.route("/").get(getAllRoles).post(createRole);
router.route("/:uuid").put(updateRole);

module.exports = router;
