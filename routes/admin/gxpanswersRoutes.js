const express = require("express");
const {
  createGxpAnswers,
  updateGxpAnswers,
  deleteGxpAnswers,
  getAllGxpAnswersOfChange,
  uploadGxpFile
} = require("../../controller/admin/gxpanswersController");

const router = express.Router();

router
  .route("/")
  .post(createGxpAnswers)
  .put(updateGxpAnswers)
  .get(deleteGxpAnswers);
router.route("/upload-gxp-file").post(uploadGxpFile)
router.route("/:uuid").get(getAllGxpAnswersOfChange);

module.exports = router;
