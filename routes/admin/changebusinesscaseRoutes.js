const express = require("express");
const { getChangeBusinessCases, createChangeBusinessCases, deleteChangeBusinessCase } = require("../../controller/admin/changebusinesscaseController");

const router = express.Router();
router.route("/").get(getChangeBusinessCases).post(createChangeBusinessCases);
router.route(":id").put(deleteChangeBusinessCase)
// router.route("/:uuid").put(updateLocation).delete(deleteLocation);
module.exports = router;
