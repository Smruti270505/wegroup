const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({

    username: {

        type: String,

        required: true
    },

    content: {

        type: String,

        required: true
    },

    likes: [

    {

        type: String
    }
],
comments: [

    {

        username: String,

        text: String
    }
],

    time: {

        type: String,

        // A function, so each post gets its own time
        default:
            () => new Date().toLocaleString()
    },
    image: {

    type: String,

    default: ""
}
});

module.exports =
    mongoose.model("Post", postSchema);