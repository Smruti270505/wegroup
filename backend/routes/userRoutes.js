const express = require("express");
const auth = require("../middleware/authMiddleware");
const users = require("../controllers/userController");

const router = express.Router();

router.post("/signup", users.signup);
router.post("/login", users.login);

router.put("/follow", auth, users.followUser);
router.get("/me", auth, users.getMe);
router.put("/me", auth, users.updateMe);
router.get("/all", auth, users.getAllUsers);
router.get("/search/users", auth, users.searchUsers);
router.get("/notifications", auth, users.getNotifications);

// Keep this last, or it would catch "/me" and "/all"
router.get("/:id", auth, users.getUser);

module.exports = router;
