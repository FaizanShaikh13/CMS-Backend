const express = require("express");
const {
  getAllBusinessProcessGroups,
  createBusinessProcessGroup,
  updateBusinessProcessGroup,
  deleteBusinessProcessGroup,
} = require("../../controller/admin/businessProcessGroupsController");

const router = express.Router();

router
  .route("/")
  .get(getAllBusinessProcessGroups)
  .post(createBusinessProcessGroup);
router
  .route("/:uuid")
  .put(updateBusinessProcessGroup)
  .delete(deleteBusinessProcessGroup);

module.exports = router;
