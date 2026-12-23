require("dotenv").config();

const http = require("http");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { Server } = require("socket.io");

const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const messageRoutes = require("./routes/messageRoutes");
const { userFromToken } = require("./middleware/authMiddleware");
const { GROUP, saveMessage } = require("./controllers/messageController");

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.log("Add MONGO_URI and JWT_SECRET to backend/.env");
    process.exit(1);
}

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected 🚀"))
    .catch((error) => console.log(error));

const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", userRoutes);
app.use("/posts", postRoutes);
app.use("/messages", messageRoutes);

app.get("/", (req, res) => res.send("WeGroup Backend Running 🚀"));

// One place to handle errors from every route
app.use((error, req, res, next) => {

    if (error.name === "CastError") {
        return res.status(404).json({ message: "Not found" });
    }

    if (error.name === "MulterError") {
        return res.status(400).json({ message: "Image must be under 5 MB" });
    }

    console.log(error);

    res.status(error.status || 500).json({
        message: error.status ? error.message : "Server error"
    });
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Chat needs a valid login token
io.use(async (socket, next) => {
    const user = await userFromToken(socket.handshake.auth.token);
    if (!user) return next(new Error("Please login again"));
    socket.username = user.name;
    next();
});

function sendOnlineUsers() {
    const names = [...io.sockets.sockets.values()].map((s) => s.username);
    io.emit("onlineUsers", [...new Set(names)]);
}

// Each user has a private "room" that all their open tabs join
const roomOf = (name) => `user:${name}`;

io.on("connection", (socket) => {

    socket.join(roomOf(socket.username));
    sendOnlineUsers();

    socket.on("sendMessage", async (data) => {
        try {
            const saved = await saveMessage(
                socket.username, data && data.to, data && data.message
            );
            if (!saved) return;

            if (saved.receiver === GROUP) {
                io.emit("receiveMessage", saved);
            } else {
                // Only the two people in the DM get it
                io.to(roomOf(saved.sender))
                    .to(roomOf(saved.receiver))
                    .emit("receiveMessage", saved);
            }
        } catch (error) {
            console.log(error);
        }
    });

    socket.on("typing", (data) => {
        const to = data && data.to;
        if (typeof to !== "string") return;

        const event = { from: socket.username, to };

        if (to === GROUP) socket.broadcast.emit("userTyping", event);
        else socket.to(roomOf(to)).emit("userTyping", event);
    });

    socket.on("disconnect", sendOnlineUsers);
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
