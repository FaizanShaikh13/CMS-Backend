const express = require("express");
const {
  getAllGxpQuestions,
  createGxpQuestions,
  updateGxpQuestion,
  deleteGxpQuestion,
} = require("../../controller/admin/gxpquestionsController");

const router = express.Router();

router.route("/").get(getAllGxpQuestions).post(createGxpQuestions);
router.route("/:uuid").put(updateGxpQuestion).delete(deleteGxpQuestion);

module.exports = router;
