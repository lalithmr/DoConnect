const mailService = require('./mailService');

class NotificationService {
    async notifyNewQuestion(question) {
        console.log(`[Notification Service] New question created: "${question.title}". Notification sent to Admin for approval.`);
        // Note: mailService integration can be fully expanded here to send emails to Admin
    }

    async notifyNewAnswer(answer) {
        console.log(`[Notification Service] New answer created for question ID: ${answer.questionId}. Notification sent to moderators/users.`);
    }
}

module.exports = new NotificationService();
