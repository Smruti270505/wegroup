const Message = require("../models/Message");
const User = require("../models/User");
const { isText } = require("../utils");

const GROUP = "Global Chat";

const publicMessage = (m) => ({
    _id: m._id,
    sender: m.sender,
    receiver: m.receiver,
    text: m.text,
    createdAt: m.createdAt
});

// Returns the saved message, or null if it isn't allowed
async function saveMessage(sender, receiver, text) {

    if (!isText(receiver, 50) || !isText(text, 1000)) return null;

    if (receiver !== GROUP) {
        if (receiver === sender) return null;
        if (!(await User.findOne({ name: receiver }))) return null;
    }

    const message = new Message({ sender, receiver, text: text.trim() });
    await message.save();
    return publicMessage(message);
}

// Last 100 messages of one conversation
async function getConversation(req, res) {

    const me = req.user.name;
    const other = req.params.name;

    // For a DM, one side must always be the logged-in user
    const filter = other === GROUP
        ? { receiver: GROUP }
        : { $or: [
            { sender: me, receiver: other },
            { sender: other, receiver: me }
        ] };

    const newest = await Message.find(filter).sort({ createdAt: -1 }).limit(100);

    res.json(newest.map(publicMessage).reverse());
}

module.exports = { GROUP, saveMessage, getConversation };
