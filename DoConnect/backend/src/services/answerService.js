const QandA = require("../models/QandA");
const notificationService = require("./notificationService");

class AnswerService {
    async createAnswer(answerDto) {
        const answer = await QandA.create({
            type: "answer",
            body: answerDto.body,
            questionId: answerDto.questionId,
            user: answerDto.user,
            isApproved: false, // Requires admin approval
        });

        // Notify admins or related service
        await notificationService.notifyNewAnswer(answer);
        
        return answer;
    }
}

module.exports = new AnswerService();
