const express = require("express");
const {
  getAllApprovalLogs,
  createApprovalLogs,
  updateApprovalLogs,
  deleteApprovalLogs,
  getAllApprovalLogsOfGxP,
  getApprovalLogsOfQMA,
  getCommentsOfStep,
} = require("../../controller/admin/approvallogsController");

const router = express.Router();
router.route("/").get(getAllApprovalLogs).post(createApprovalLogs);
router.route("/:uuid").put(updateApprovalLogs).delete(deleteApprovalLogs);
router.route("/get-for-GxP").get(getAllApprovalLogsOfGxP);
router.route("/get-for-qma/:uuid").get(getApprovalLogsOfQMA);
router.route("/comments").get(getCommentsOfStep);
module.exports = router;
