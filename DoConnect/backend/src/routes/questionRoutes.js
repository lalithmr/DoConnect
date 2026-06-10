const express = require("express");
const router = express.Router();
const {
    getQuestions,
    getQuestionById,
    createQuestion,
    updateQuestion,
    resolveQuestion,
    approveQuestion,
    deleteQuestion,
    getAllQuestionsAdmin
} = require("../controllers/questionController");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

router.route("/")
    .get(getQuestions)
    .post(authMiddleware, createQuestion);

router.route("/admin/all")
    .get(authMiddleware, adminMiddleware, getAllQuestionsAdmin);

router.route("/:id")
    .get(getQuestionById)
    .put(authMiddleware, updateQuestion)
    .delete(authMiddleware, adminMiddleware, deleteQuestion);

router.route("/:id/approve")
    .put(authMiddleware, adminMiddleware, approveQuestion);

router.route("/:id/resolve")
    .put(authMiddleware, adminMiddleware, resolveQuestion);

module.exports = router;
