// Small helpers shared by the controllers

const isText = (value, max = 1000) =>
    typeof value === "string" && value.trim().length > 0 && value.length <= max;

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Only these fields ever leave the server. Never send the password.
const publicUser = (user) => ({
    _id: user._id,
    name: user.name,
    bio: user.bio || "",
    profilePicture: user.profilePicture,
    followers: user.followers,
    following: user.following
});

// The logged-in user also gets their own email
const privateUser = (user) => ({ ...publicUser(user), email: user.email });

module.exports = { isText, escapeRegex, publicUser, privateUser };
