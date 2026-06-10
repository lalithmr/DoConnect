require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const connectDB = require("./src/config/db");
connectDB();

const authRoutes = require("./src/routes/authRoutes");
const adminAuthRoutes = require("./src/routes/adminAuthRoutes");
const userRoutes = require("./src/routes/userRoutes");
const questionRoutes = require("./src/routes/questionRoutes");
const answerRoutes = require("./src/routes/answerRoutes");

app.use("/api/auth", authRoutes); // User Authentication
app.use("/api/admin/auth", adminAuthRoutes); // Admin Authentication
app.use("/api/users", userRoutes); // User CRUD
app.use("/api/questions", questionRoutes);
app.use("/api/answers", answerRoutes);

// Create HTTP Server and bind socket.io
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on("connection", (socket) => {
    console.log(`User connected to Socket.IO: ${socket.id}`);

    // Allow user to join a specific room (e.g. "lobby" or private rooms)
    socket.on("join_room", (room) => {
        socket.join(room);
        console.log(`User ${socket.id} joined room: ${room}`);
    });

    // Broadcast messages to the room
    socket.on("send_message", (data) => {
        // data structure: { room, senderName, messageText, timestamp }
        io.to(data.room).emit("receive_message", data);
    });

    socket.on("disconnect", () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});