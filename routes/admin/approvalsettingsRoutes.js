const express = require("express");

const {
  getAllApprovalSettings,
  createApprovalSettings,
  updateApprovalSettings,
  deleteApprovalSettings,
} = require("../../controller/admin/approvalsettingsController");

const router = express.Router();
router.route("/").get(getAllApprovalSettings).post(createApprovalSettings);
router
  .route("/:uuid")
  .put(updateApprovalSettings)
  .delete(deleteApprovalSettings);

module.exports = router;
