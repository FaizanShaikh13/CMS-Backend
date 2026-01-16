const express = require("express");
const {
  getAllGroups,
  createGroups,
  updateGroups,
  deleteGroup,
} = require("../../controller/admin/groupsController");

const router = express.Router();

router.route("/").get(getAllGroups).post(createGroups);
router.route("/:uuid").put(updateGroups).delete(deleteGroup);

module.exports = router;
