const express = require("express");
const {
  getAllTechnicalProcess,
  createTechnicalProcess,
  updateTechnicalProcess,
  deleteTechnicalProcess,
  SameTechnicalProcess,
  getAllTechnicalProcessForFilter,
} = require("../../controller/admin/technicalprocesses");

const router = express.Router();

router.route("/").post(createTechnicalProcess);
router.route("/filters").get(getAllTechnicalProcessForFilter);
router
  .route("/:uuid")
  .get(getAllTechnicalProcess)
  .put(updateTechnicalProcess)
  .delete(deleteTechnicalProcess);
router.route("/similar-tech-process").post(SameTechnicalProcess);
module.exports = router;
