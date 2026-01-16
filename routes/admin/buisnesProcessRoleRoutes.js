const express = require("express");
const {
  getAllBuisnessProcesRole,
} = require("../../controller/admin/buisnesProcessRoleControllers");

const router = express.Router();

router.route("/").get(getAllBuisnessProcesRole);

module.exports = router;
