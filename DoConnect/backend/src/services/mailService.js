const nodemailer = require("nodemailer");
const User = require("../models/User");
require("dotenv").config();

// Create standard transporter using environment variables or a fallback/mock transport
const createTransporter = () => {
    // If SMTP environment variables are defined, use them
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_PORT == 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }

    // Default: local mock logger transport so it never crashes even if SMTP is not configured
    return {
        sendMail: async (mailOptions) => {
            console.log("------------------- MOCK EMAIL SENT -------------------");
            console.log(`To: ${mailOptions.to}`);
            console.log(`Subject: ${mailOptions.subject}`);
            console.log(`Body: \n${mailOptions.text}`);
            console.log("-------------------------------------------------------");
            return { messageId: "mock-id-" + Date.now() };
        }
    };
};

const sendEmailToAdmins = async (subject, text) => {
    try {
        // Find all admins in the database
        const admins = await User.find({ role: "admin", isActive: true });
        if (admins.length === 0) {
            console.log("No active admins found to send email notifications to.");
            return;
        }

        const adminEmails = admins.map(admin => admin.email).join(",");
        const transporter = createTransporter();

        const mailOptions = {
            from: process.env.SMTP_FROM || '"DoConnect Notifications" <lalithkumarmr572@gmail.com>',
            to: adminEmails,
            subject: subject,
            text: text
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Notification email sent successfully: ${info.messageId}`);
    } catch (error) {
        console.error("Error sending notification email to admins:", error.message);
    }
};

const sendEmailToUser = async (userEmail, subject, text) => {
    try {
        if (!userEmail) return;
        const transporter = createTransporter();

        const mailOptions = {
            from: process.env.SMTP_FROM || '"DoConnect Notifications" <lalithkumarmr572@gmail.com>',
            to: userEmail,
            subject: subject,
            text: text
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Notification email sent successfully to ${userEmail}: ${info.messageId}`);
    } catch (error) {
        console.error(`Error sending notification email to user ${userEmail}:`, error.message);
    }
};

module.exports = { sendEmailToAdmins, sendEmailToUser };
