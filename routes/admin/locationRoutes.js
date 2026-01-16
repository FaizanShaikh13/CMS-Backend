const express = require("express");
const {
  getLocations,
  createLocations,
  updateLocation,
  deleteLocation,
} = require("../../controller/admin/locationController");

const router = express.Router();
router.route("/").get(getLocations).post(createLocations);
router.route("/:uuid").put(updateLocation).delete(deleteLocation);
module.exports = router;
