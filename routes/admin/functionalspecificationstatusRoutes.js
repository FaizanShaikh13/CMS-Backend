const express = require("express");
const {
  getAllFunctionalSpecificationStatus,
  createFunctionalSpecificationStatus,
  updateFunctionalSpecificationStatus,
  deleteFunctionalSpecificationStatus,
} = require("../../controller/admin/functionalspecificationstatusController");

const router = express.Router();

router
  .route("/")
  .get(getAllFunctionalSpecificationStatus)
  .post(createFunctionalSpecificationStatus);
router
  .route("/:uuid")
  .put(updateFunctionalSpecificationStatus)
  .delete(deleteFunctionalSpecificationStatus);

module.exports = router;
