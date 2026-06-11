const QandA = require("../models/QandA");
const User = require("../models/User");
const { sendEmailToAdmins, sendEmailToUser } = require("../services/mailService");
class AnswerDTO {
    constructor({ body, questionId, user }) {
        if (!body || !questionId) {
            throw new Error("Body and questionId are required for an answer.");
        }
        this.body = body;
        this.questionId = questionId;
        this.user = user;
    }
}

const answerService = require("../services/answerService");

// Get all approved answers for a specific question
const getAnswersForQuestion = async (req, res) => {
    try {
        const answers = await QandA.find({
            type: "answer",
            questionId: req.params.questionId,
            isApproved: true,
        }).populate("user", "name email");
        res.json(answers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: view ALL answers (including unapproved)
const getAllAnswersAdmin = async (req, res) => {
    try {
        const answers = await QandA.find({ type: "answer" })
            .populate("user", "name email")
            .populate("questionId", "title");
        res.json(answers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createAnswer = async (req, res) => {
    try {
        const { body, questionId } = req.body;
        const dto = new AnswerDTO({ body, questionId, user: req.user.id });
        const answer = await answerService.createAnswer(dto);
        //mail for admin
        sendEmailToAdmins("New Answer Pending Approval", `A new answer has been submitted and is waiting for your approval.`);
        //mail for user
        const question = await QandA.findById(questionId).populate("user");
        if (question && question.user && question.user.email) {
            sendEmailToUser(question.user.email, "New Answer on Your Question", `Someone has posted a new answer to your question "${question.title}". It is currently pending admin approval.`);
        }

        res.status(201).json(answer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const approveAnswer = async (req, res) => {
    try {
        const answer = await QandA.findOne({ _id: req.params.id, type: "answer" }).populate("user");
        if (!answer) return res.status(404).json({ message: "Answer not found" });

        answer.isApproved = true;
        const updated = await answer.save();
        //mail for user
        if (answer.user && answer.user.email) {
            sendEmailToUser(answer.user.email, "Answer Approved", `Good news! Your answer has been approved by an admin and is now visible to everyone.`);
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Toggle like on an answer/question
const likeAnswer = async (req, res) => {
    try {
        const post = await QandA.findById(req.params.id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        const userId = req.user.id;
        const alreadyLiked = post.likes.some((id) => id.toString() === userId);

        if (alreadyLiked) {
            post.likes = post.likes.filter((id) => id.toString() !== userId);
        } else {
            post.likes.push(userId);
        }

        const updated = await post.save();
        res.json({ likes: updated.likes.length, liked: !alreadyLiked });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add a comment to an answer/question
const commentAnswer = async (req, res) => {
    try {
        const { body } = req.body;
        if (!body) return res.status(400).json({ message: "Comment body is required" });

        const post = await QandA.findById(req.params.id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        post.comments.push({ body, user: req.user.id });
        const updated = await post.save();
        res.status(201).json(updated.comments[updated.comments.length - 1]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteAnswer = async (req, res) => {
    try {
        const answer = await QandA.findOne({ _id: req.params.id, type: "answer" });
        if (!answer) return res.status(404).json({ message: "Answer not found" });

        await answer.deleteOne();
        res.json({ message: "Answer removed" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAnswersForQuestion,
    createAnswer,
    likeAnswer,
    commentAnswer,
    approveAnswer,
    deleteAnswer,
    getAllAnswersAdmin,
};
