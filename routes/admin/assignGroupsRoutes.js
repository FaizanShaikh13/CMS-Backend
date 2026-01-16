const express = require("express");
const {
  getAllAssignToGroups,
  createAssignToGroups,
  updateAssignToGroups,
  deleteAssignToGroup,
  getAssignToGroups,
} = require("../../controller/admin/assignGroupsController");

const router = express.Router();

router.route("/").get(getAllAssignToGroups).post(createAssignToGroups);
router.route("/get-assign-to-groups").get(getAssignToGroups);
router.route("/:uuid").put(updateAssignToGroups).delete(deleteAssignToGroup);

module.exports = router;
