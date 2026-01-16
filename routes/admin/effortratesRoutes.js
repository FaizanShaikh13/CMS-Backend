const express = require("express");
const {
    createEffortRates, getEffortRates
} = require("../../controller/admin/effortratesController");

const router = express.Router();
router.route("/").put(createEffortRates).get(getEffortRates)
// router.route("/:uuid").put(updateLocation).delete(deleteLocation);
module.exports = router;
