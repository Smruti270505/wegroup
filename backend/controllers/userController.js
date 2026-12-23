const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { isText, escapeRegex, publicUser, privateUser } = require("../utils");

async function signup(req, res) {

    const { name, email, password } = req.body || {};

    if (!isText(name, 50) || !isText(email, 200) || !isText(password, 200)) {
        return res.status(400).json({ message: "All fields required" });
    }

    const cleanName = name.trim();

    if (await User.findOne({ email })) {
        return res.status(400).json({ message: "User already exists" });
    }

    // Posts and follows are linked by name, so names must be unique
    const sameName = new RegExp(`^${escapeRegex(cleanName)}$`, "i");

    if (cleanName.toLowerCase() === "global chat" || await User.findOne({ name: sameName })) {
        return res.status(400).json({ message: "Name already taken" });
    }

    const user = new User({
        name: cleanName,
        email,
        password: await bcrypt.hash(password, 10)
    });

    await user.save();

    res.status(201).json({ message: "Signup successful" });
}

async function login(req, res) {

    const { email, password } = req.body || {};

    if (!isText(email, 200) || !isText(password, 200)) {
        return res.status(400).json({ message: "All fields required" });
    }

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Wrong email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d"
    });

    res.json({ message: "Login successful", token, user: privateUser(user) });
}

async function followUser(req, res) {

    const { targetUserName } = req.body || {};

    if (!isText(targetUserName, 50)) {
        return res.status(400).json({ message: "User name required" });
    }

    const currentUser = req.user;
    const targetUser = await User.findOne({ name: targetUserName });

    if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
    }

    if (currentUser.name === targetUser.name) {
        return res.status(400).json({ message: "Cannot follow yourself" });
    }

    let message;

    if (currentUser.following.includes(targetUser.name)) {

        currentUser.following =
            currentUser.following.filter((n) => n !== targetUser.name);
        targetUser.followers =
            targetUser.followers.filter((n) => n !== currentUser.name);
        message = `Unfollowed ${targetUser.name}`;

    } else {

        currentUser.following.push(targetUser.name);
        targetUser.followers.push(currentUser.name);
        message = `Now following ${targetUser.name}`;

        await new Notification({
            receiver: targetUser.name,
            sender: currentUser.name,
            type: "follow",
            message: `${currentUser.name} started following you`
        }).save();
    }

    await currentUser.save();
    await targetUser.save();

    res.json({ message, currentUser: privateUser(currentUser) });
}

async function getMe(req, res) {
    res.json(privateUser(req.user));
}

async function updateMe(req, res) {

    const { bio } = req.body || {};

    if (typeof bio !== "string" || bio.length > 300) {
        return res.status(400).json({ message: "Bio must be 300 characters or less" });
    }

    req.user.bio = bio.trim();
    await req.user.save();

    res.json(privateUser(req.user));
}

async function getUser(req, res) {

    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json(publicUser(user));
}

async function getAllUsers(req, res) {
    const users = await User.find({});
    res.json(users.map((u) => ({ _id: u._id, name: u.name })));
}

async function searchUsers(req, res) {

    const { query } = req.query;

    if (!isText(query, 50)) return res.json([]);

    const users = await User.find({
        name: { $regex: escapeRegex(query), $options: "i" }
    });

    res.json(users.map((u) => ({ _id: u._id, name: u.name })));
}

async function getNotifications(req, res) {

    const notifications = await Notification
        .find({ receiver: req.user.name })
        .sort({ createdAt: -1 });

    res.json(notifications);
}

module.exports = {
    signup,
    login,
    followUser,
    getMe,
    updateMe,
    getUser,
    getAllUsers,
    searchUsers,
    getNotifications
};
