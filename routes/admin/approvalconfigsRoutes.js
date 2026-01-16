const express = require("express");
const {
  getAllApprovalConfigs,
  createApprovalConfig,
  updateApprovalConfig,
  deleteApprovalConfig,
} = require("../../controller/admin/approvalconfigsController");

const router = express.Router();
router.route("/").get(getAllApprovalConfigs).post(createApprovalConfig);
router.route("/:uuid").put(updateApprovalConfig).delete(deleteApprovalConfig);

module.exports = router;
