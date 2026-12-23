const Post = require("../models/Post");
const Notification = require("../models/Notification");
const { isText } = require("../utils");

// Send the like count only. Old likes are stored as emails.
const publicPost = (post) => ({
    _id: post._id,
    username: post.username,
    content: post.content,
    image: post.image,
    time: post.time,
    likeCount: post.likes.length,
    comments: post.comments
});

async function notify(receiver, sender, type, message) {
    if (receiver === sender) return;
    await new Notification({ receiver, sender, type, message }).save();
}

async function createPost(req, res) {

    const { content } = req.body || {};

    if (!isText(content, 200)) {
        return res.status(400).json({ message: "Post needs 1 to 200 characters" });
    }

    const post = new Post({
        username: req.user.name,
        content: content.trim(),
        image: req.file ? req.file.path : ""
    });

    await post.save();

    res.status(201).json({ message: "Post created", post: publicPost(post) });
}

async function getPosts(req, res) {
    const posts = await Post.find();
    res.json(posts.map(publicPost));
}

async function likePost(req, res) {

    const post = await Post.findById(req.params.id);

    if (!post) {
        return res.status(404).json({ message: "Post not found" });
    }

    const { name, email } = req.user;

    // Older likes used the email, so check both
    const mine = (value) => value === name || value === email;

    if (post.likes.some(mine)) {
        post.likes = post.likes.filter((value) => !mine(value));
    } else {
        post.likes.push(name);
        await notify(post.username, name, "like", `${name} liked your post`);
    }

    await post.save();

    res.json({ message: "Post updated", likes: post.likes.length });
}

async function addComment(req, res) {

    const { text } = req.body || {};

    if (!isText(text, 500)) {
        return res.status(400).json({ message: "Comment needs 1 to 500 characters" });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
        return res.status(404).json({ message: "Post not found" });
    }

    const { name } = req.user;

    post.comments.push({ username: name, text: text.trim() });
    await post.save();

    await notify(post.username, name, "comment", `${name} commented on your post`);

    res.json({ message: "Comment added" });
}

module.exports = { createPost, getPosts, likePost, addComment };
