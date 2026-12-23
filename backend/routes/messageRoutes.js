const express = require("express");
const auth = require("../middleware/authMiddleware");
const { getConversation } = require("../controllers/messageController");

const router = express.Router();

router.get("/:name", auth, getConversation);

module.exports = router;
