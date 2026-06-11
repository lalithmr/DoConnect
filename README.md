# DoConnect

## Project Overview

DoConnect is a MERN-stack Q&A platform and community forum designed to connect users who want to ask questions, share knowledge, and collaborate. Similar to StackOverflow,Quora and Reddit, users can create discussion threads, provide answers, and engage in real-time chat. The platform also includes a robust Admin Dashboard to moderate content, ensuring a high-quality environment. Email notifications automatically keep users and admins updated on the status of their posts.

---

## Features

### User Features
- **Register/Login:** Secure authentication using JWT and bcrypt.
- **Ask Questions:** Post questions categorized by topic.
- **Search Questions:** Easily find relevant discussions using a search bar.
- **Answer Questions:** Contribute knowledge by providing answers to open questions.
- **Like & Comment on Answers:** Engage with the community by upvoting and discussing answers.
- **Real-Time Chat:** Chat with other users in real-time using Socket.io.
- **Email Notifications:** Receive automated emails when your questions or answers are approved, or when someone answers your question.

### Admin Features
- **Manage Users:** View and manage the user base.
- **Approve Questions/Answers:** Moderation queue to approve content before it goes public.
- **Delete Inappropriate Content:** Maintain community guidelines by removing harmful posts.
- **Resolve Discussion Threads:** Mark questions as resolved.
- **Admin Email Notifications:** Receive instant alerts when new content requires moderation.

---

## Tech Stack

### Frontend
- **React.js & Vite:** Fast, modern UI development.
- **React Router (v7):** Client-side navigation.
- **Material UI (MUI):** Beautiful, responsive, and pre-built accessible components.
- **Formik & Yup:** Robust form state management and validation.
- **Axios:** Promise-based HTTP client for making API requests.
- **Socket.io-client:** Real-time bi-directional communication for chat.

### Backend
- **Node.js & Express.js:** Lightweight and efficient server framework.
- **MongoDB & Mongoose:** NoSQL database for flexible and scalable data storage.
- **Socket.io:** WebSockets for handling real-time chat events.
- **Nodemailer:** Email service integration for automated notifications.

### Security
- **JWT (JSON Web Tokens):** Secure, stateless authentication.
- **Bcrypt.js:** Password hashing to protect user credentials.

### Testing
- **Supertest:** Comprehensive unit and integration testing for the backend API.
- **Cypress:** End-to-End (E2E) visual testing for frontend user flows (Authentication, Q&A).

---

## Project Architecture

The application follows a standard Client-Server Architecture:
1. **Frontend (React):** Acts as the presentation layer. It manages local state and renders the UI.
2. **REST APIs (Express):** The bridge between the client and the database. It handles routing, business logic, validation, and authentication.
3. **Database (MongoDB):** The data persistence layer.
4. **WebSockets:** A parallel connection alongside REST to handle instant chat messaging.

**High-level workflow:**  
`Frontend (Vite/React)` ⟷ `REST APIs & WebSockets` ⟷ `Backend (Node/Express)` ⟷ `MongoDB`

---

## Database Design (Mongoose Models)

1. **User Collection:** Stores `name`, `email`, hashed `password`, `role` (user/admin), and `isActive` status.
2. **QandA Collection** 
   - **Questions:** Stores `type: "question"`, `title`, `body`, `topic`, `user` reference, `status`, and `isApproved` flag.
   - **Answers:** Stores `type: "answer"`, `body`, `questionId` reference, `user` reference, array of `likes`, array of `comments`, and `isApproved` flag.

---

## API Modules

- **Authentication APIs (`/api/auth`, `/api/admin/auth`):** Handles User/Admin Registration and Login.
- **User APIs (`/api/users`):** Fetch profiles and manage user accounts.
- **Question APIs (`/api/questions`):** CRUD operations for questions, including search and resolution.
- **Answer APIs (`/api/answers`):** CRUD operations for answers, including liking and commenting functionality.
- **Admin APIs:** Special protected routes for admins to approve/delete questions and answers.
- **Chat APIs:** WebSocket event listeners for real-time messaging.

---

## Installation & Setup

### Prerequisites
- Node.js (v16+)
- MongoDB Atlas account (or local MongoDB instance)
- Google account with an App Password (for Nodemailer)

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:  
   `cd backend`
2. Install dependencies:  
   `npm install`
3. Create a `.env` file in the `backend` directory (see Environment Variables below).
4. Start the server:  
     `node server.js`

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:  
   `cd frontend`
2. Install dependencies:  
   `npm install`
3. Start the Vite development server:  
   `npm run dev`

---

## Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/DoConnect
JWT_SECRET=your_super_secret_jwt_key

# SMTP Configuration (For Email Notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_google_app_password
SMTP_FROM="DoConnect Notifications <your_email@gmail.com>"
```

---

## Testing

### Backend (Unit & Integration)
Navigate to the `backend` directory and run:
```bash
npx jest
```
This runs the Supertest suite against the API endpoints.

### Frontend (End-to-End E2E)
Navigate to the `frontend` directory. Ensure your backend and frontend development servers are already running.
- **To open the visual test runner:**
  ```bash
  npx cypress open
  ```
- **To run tests headlessly in the console:**
  ```bash
  npx cypress run
  ```

---

## Future Enhancements
- **User Reputation System:** Award points/badges for upvoted answers to gamify participation.
- **Advanced Search & Filtering:** Filter by tags, date, and most upvoted.
- **File Attachments:** Allow users to upload screenshots or code snippets alongside their questions and answers.

Done by 
LALITH KUMAR MR 

github link : https://github.com/lalithmr/DoConnect.git
