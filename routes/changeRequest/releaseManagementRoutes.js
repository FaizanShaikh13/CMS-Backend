const express = require("express");
const {
  getAllAssignedCRs,
  getAllNotAssignedReleaseCRs,
  getAllSAPNumberCRs,
} = require("../../controller/ChangeRequest/releaseManagementController");

const router = express.Router();

router.route("/release-not-assinged").get(getAllNotAssignedReleaseCRs);
router.route("/crs-with-sap-number/:uuid").get(getAllSAPNumberCRs);
router.route("/:uuid").get(getAllAssignedCRs);

module.exports = router;
