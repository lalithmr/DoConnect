const QandA = require("../models/QandA");
const notificationService = require("./notificationService");

class QuestionService {
    async createQuestion(questionDto) {
        const question = await QandA.create({
            type: "question",
            title: questionDto.title,
            body: questionDto.body,
            topic: questionDto.topic,
            user: questionDto.user,
            isApproved: false, // Requires admin approval
        });

        // Notify admins or related service
        await notificationService.notifyNewQuestion(question);
        
        return question;
    }
}

module.exports = new QuestionService();
