const express = require("express");
const { protect } = require("../middlewares/protect");
const {
  checkCompatibility,
  createDelegation,
  getActiveDelegations,
  getPreviousDelegations,
  revokeDelegationAPI,
} = require("../controller/delegateUser");
const router = express.Router();

router.route("/").post(protect, createDelegation).get(getActiveDelegations);
router.route("/previous").get(getPreviousDelegations);
router.route("/revoke/:uuid").post(protect, revokeDelegationAPI);
router.route("/check/:for").get(protect, checkCompatibility);
module.exports = router;
