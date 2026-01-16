const express = require("express");

const {
  registerUser,
  getSingleUser,
  loginUser,
  updateuser,
  getAllUsers,
  getUsersOfAssignedTo,
  getTechnicalAssignToUsers,
  getUserById,
  getAllTechnicalAndProcessExpertUser,
  deleteUsers,
  getAllBusinessProcessGroupUsers,
} = require("../controller/authController");
const { protect } = require("../middlewares/protect");

const { verifyUser } = require("../middlewares/verifyUser");

const router = express.Router();

router.route("/:uuid").put(protect, updateuser);

router.route("/get-single-user/:uuid").get(protect, getUserById);
router.route("/register").post(protect, registerUser);
router.route("/login").post(verifyUser, loginUser);
router.route("/").get(protect, getAllUsers);
router.route("/me").get(protect, getSingleUser);
router.route("/users").get(protect, getAllTechnicalAndProcessExpertUser);
router.route("/users-of-assigned-to").get(protect, getUsersOfAssignedTo);
router.route("/delete").post(protect, deleteUsers);
router
  .route("/get-all-users-for-group")
  .get(protect, getAllBusinessProcessGroupUsers);

module.exports = router;
