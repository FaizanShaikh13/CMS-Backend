const express = require("express");
const {
  createReleases,
  getAllReleases,
  updateReleases,
  deleteReleases,
} = require("../../controller/admin/releasesController");

const router = express.Router();
router.route("/").get(getAllReleases).post(createReleases);
router.route("/:uuid").put(updateReleases).delete(deleteReleases);

module.exports = router;
