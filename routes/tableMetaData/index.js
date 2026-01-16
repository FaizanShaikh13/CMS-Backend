const express = require("express");
const {
  getTableMetaData,
  createTableMetaData,
} = require("../../controller/tableMetaData");
const router = express.Router();

router.route("/").post(createTableMetaData);
router.route("/:tableName").get(getTableMetaData);

module.exports = router;
