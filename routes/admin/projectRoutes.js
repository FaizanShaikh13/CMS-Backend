const express = require("express");
const {
  getProjects,
  createProjects,
  updateProject,
  deleteProject,
} = require("../../controller/admin/projectController");

const router = express.Router();
router.route("/").get(getProjects).post(createProjects);
router.route("/:uuid").put(updateProject).delete(deleteProject);
module.exports = router;
