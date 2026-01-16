const express = require("express");
const {
  getAuditRecords,
  createAuditTrail,
} = require("../../controller/admin/audittrailcontroller");
const {
  createChangeRequest,
  updateChangeRequest,
  getSingleChange,
  getAwaitingForMyApproval,
  getUsersChangeRequest,
  getChangeRequestCount,
  getChangesIHaveWorkedOn,
  getAllActiveChangeRequests,
  getMyClosedChangeRequest,
  getTotalRequest,
  getTotalRequestWithProject,
  getCSVExport,
  getAssignedToMeRequests,
  getMyRequest,
  createDraftChangeRequest,
  getFormerChanges,
  getIsParkedRequest,
  getTotalCRBRequests,
  getAllCancelledRequests,
  reactivateChangeRequest,
} = require("../../controller/ChangeRequest/changerequestController");

const router = express.Router();

router.route("/").get(getChangeRequestCount).post(createChangeRequest);
router.route("/upload-urs-documents").post(createDraftChangeRequest);

router.route("/export").post(getCSVExport);
router.route("/awaiting-my-approval").get(getAwaitingForMyApproval);
router.route("/my-closed-crs").get(getMyClosedChangeRequest);
router.route("/raised-by-me").get(getUsersChangeRequest);
router.route("/requests-mine").get(getMyRequest);
router.route("/cr-i-have-worked-on").get(getChangesIHaveWorkedOn);
router.route("/active-crs").get(getAllActiveChangeRequests);
router.route("/total-requests").get(getTotalRequest);
router.route("/assigned-to-me").get(getAssignedToMeRequests);
router.route("/crs-with-project").get(getTotalRequestWithProject);
router.route("/crb-requests").get(getTotalCRBRequests);
router.route("/parked-crs").get(getIsParkedRequest);
router.route("/cancelled-crs").get(getAllCancelledRequests);

router.route("/audits/:uuid").get(getAuditRecords);
router.route("/reactivate/:uuid").put(reactivateChangeRequest);
router.route("/audits/create").post(createAuditTrail);
router.route("/former-crs").get(getFormerChanges);

router.route("/:uuid").get(getSingleChange).put(updateChangeRequest);

module.exports = router;
