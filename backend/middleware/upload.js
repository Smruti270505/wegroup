const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const storage = new CloudinaryStorage({
    cloudinary,
    params: { folder: "wegroup" }
});

const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(req, file, callback) {
        if (allowed.includes(file.mimetype)) return callback(null, true);
        const error = new Error("Only JPG, PNG, GIF or WEBP images are allowed");
        error.status = 400;
        callback(error);
    }
});

module.exports = upload;
