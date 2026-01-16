const express = require("express");
const {
  getAllDevelopmentStatus,
  createDevelopmentStatus,
  updateDevelopmentStatus,
  deleteDevelopmentStatus,
} = require("../../controller/admin/developmentstatusController");

const router = express.Router();

router.route("/").get(getAllDevelopmentStatus).post(createDevelopmentStatus);
router
  .route("/:uuid")
  .put(updateDevelopmentStatus)
  .delete(deleteDevelopmentStatus);

module.exports = router;
