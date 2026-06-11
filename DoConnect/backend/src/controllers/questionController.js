const QandA = require("../models/QandA");
const User = require("../models/User");
const { sendEmailToAdmins, sendEmailToUser } = require("../services/mailService");
class QuestionDTO {
    constructor({ title, body, topic, user }) {
        if (!title || !body) {
            throw new Error("Title and body are required for a question.");
        }
        this.title = title;
        this.body = body;
        this.topic = topic || "General";
        this.user = user;
    }
}

const questionService = require("../services/questionService");

// Get all approved questions (public)
const getQuestions = async (req, res) => {
    try {
        const { search } = req.query || {};
        let query = { type: "question", isApproved: true };

        if (search) {
            const escapedSearch = search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            query.title = { $regex: "^" + escapedSearch, $options: "i" };
        }

        const questions = await QandA.find(query)
            .populate("user", "name email")
            .sort({ createdAt: -1 });
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: view ALL questions (including unapproved)
const getAllQuestionsAdmin = async (req, res) => {
    try {
        const questions = await QandA.find({ type: "question" })
            .populate("user", "name email")
            .sort({ createdAt: -1 });
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
//for user
const getQuestionById = async (req, res) => {
    try {
        const question = await QandA.findOne({ _id: req.params.id, type: "question" })
            .populate("user", "name email");
        if (question) {
            res.json(question);
        } else {
            res.status(404).json({ message: "Question not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createQuestion = async (req, res) => {
    try {
        const { title, body, topic } = req.body;
        const dto = new QuestionDTO({ title, body, topic, user: req.user.id });
        const question = await questionService.createQuestion(dto);
        //mail for admin
        sendEmailToAdmins("New Question Pending Approval", `A new question titled "${title}" has been submitted and is waiting for your approval.`);

        const user = await User.findById(req.user.id);
        if (user && user.email) {
            //mail for user
            sendEmailToUser(user.email, "Question Submitted", `Your question "${title}" has been successfully submitted and is pending admin approval.`);
        }

        res.status(201).json(question);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateQuestion = async (req, res) => {
    try {
        const question = await QandA.findOne({ _id: req.params.id, type: "question" });
        if (!question) return res.status(404).json({ message: "Question not found" });

        question.title = req.body.title || question.title;
        question.body = req.body.body || question.body;
        question.topic = req.body.topic || question.topic;
        const updated = await question.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const approveQuestion = async (req, res) => {
    try {
        const question = await QandA.findOne({ _id: req.params.id, type: "question" }).populate("user");
        if (!question) return res.status(404).json({ message: "Question not found" });

        question.isApproved = true;
        const updated = await question.save();

        if (question.user && question.user.email) {
            sendEmailToUser(question.user.email, "Question Approved", `Good news! Your question "${question.title}" has been approved by an admin and is now visible to everyone.`);
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const resolveQuestion = async (req, res) => {
    try {
        const question = await QandA.findOne({ _id: req.params.id, type: "question" });
        if (!question) return res.status(404).json({ message: "Question not found" });

        question.status = "resolved";
        const updated = await question.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteQuestion = async (req, res) => {
    try {
        const question = await QandA.findOne({ _id: req.params.id, type: "question" });
        if (!question) return res.status(404).json({ message: "Question not found" });

        await question.deleteOne();
        res.json({ message: "Question removed" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getQuestions,
    getQuestionById,
    createQuestion,
    updateQuestion,
    approveQuestion,
    resolveQuestion,
    deleteQuestion,
    getAllQuestionsAdmin,
};
