const express = require("express");
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser } = require("../controllers/userController");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

// Admin can perform CRUD operations on Users
router.route("/")
    .get(authMiddleware, adminMiddleware, getAllUsers);

router.route("/:id")
    .get(authMiddleware, adminMiddleware, getUserById)
    .put(authMiddleware, adminMiddleware, updateUser)
    .delete(authMiddleware, adminMiddleware, deleteUser);

module.exports = router;
