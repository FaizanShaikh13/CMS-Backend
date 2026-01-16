const express = require("express");
const {
  getAllConfigurationItems,
  createConfigurationItems,
  updateConfigurationItems,
  deleteConfigurationItems,
} = require("../../controller/admin/configurationitems");

const router = express.Router();
router.route("/").get(getAllConfigurationItems).post(createConfigurationItems);
router
  .route("/:uuid")
  .put(updateConfigurationItems)
  .delete(deleteConfigurationItems);
module.exports = router;
