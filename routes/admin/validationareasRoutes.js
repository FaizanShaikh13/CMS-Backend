const express = require("express");
const {
  getAllValidations,
  createValidations,
  updateValidations,
  deleteValidations,
} = require("../../controller/admin/validationareas");

const router = express.Router();

router.route("/").get(getAllValidations).post(createValidations);
router.route("/:uuid").put(updateValidations).delete(deleteValidations);
module.exports = router;
