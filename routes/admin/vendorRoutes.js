const express = require("express");
const {
  getAllVendors,
  createVendors,
  deleteVendor,
  updateVendor,
} = require("../../controller/admin/vendors");

const router = express.Router();

router.route("/").get(getAllVendors).post(createVendors);
router.route("/:uuid").put(updateVendor).delete(deleteVendor);

module.exports = router;
