const express = require("express");
const {
  getBusinessProcess,
  createBusinessProcess,
  updateBusinessProcess,
  deleteBusinessProcess,
  getBusinessProcessForCR,
  getBusinessProcessTypes,
  updateBusinessProcessType,
} = require("../../controller/admin/businessProcess");

const router = express.Router();

router.route("/").get(getBusinessProcess).post(createBusinessProcess);
router.route("/types").get(getBusinessProcessTypes);
router.route("/types/:uuid").put(updateBusinessProcessType);
router.route("/for-cr").get(getBusinessProcessForCR);

router.route("/:uuid").put(updateBusinessProcess).delete(deleteBusinessProcess);

module.exports = router;
