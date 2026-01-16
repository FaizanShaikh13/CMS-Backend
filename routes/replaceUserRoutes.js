const router = require("express").Router();
const { replaceUser, getReplacements } = require("../controller/replaceUser");
router.route("/").post(replaceUser).get(getReplacements);

module.exports = router;
