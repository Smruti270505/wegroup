const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Returns the user a token belongs to, or null
async function userFromToken(token) {
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        return await User.findById(verified.id);
    } catch (error) {
        return null;
    }
}

async function authMiddleware(req, res, next) {

    const header = req.header("Authorization") || "";
    const token = header.replace("Bearer ", "");

    const user = token ? await userFromToken(token) : null;

    if (!user) {
        return res.status(401).json({ message: "Please login again" });
    }

    // Who the user is comes from the token, never from the request body
    req.user = user;
    next();
}

module.exports = authMiddleware;
module.exports.userFromToken = userFromToken;
