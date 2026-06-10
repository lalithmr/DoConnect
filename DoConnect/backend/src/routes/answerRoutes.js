const express = require("express");
const router = express.Router();
const {
    getAnswersForQuestion,
    createAnswer,
    likeAnswer,
    commentAnswer,
    approveAnswer,
    deleteAnswer,
    getAllAnswersAdmin
} = require("../controllers/answerController");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

router.route("/")
    .post(authMiddleware, createAnswer);

router.route("/admin/all")
    .get(authMiddleware, adminMiddleware, getAllAnswersAdmin);

router.route("/question/:questionId")
    .get(getAnswersForQuestion);

router.route("/:id")
    .delete(authMiddleware, adminMiddleware, deleteAnswer);

router.route("/:id/approve")
    .put(authMiddleware, adminMiddleware, approveAnswer);

router.route("/:id/like")
    .put(authMiddleware, likeAnswer);

router.route("/:id/comment")
    .post(authMiddleware, commentAnswer);

module.exports = router;
