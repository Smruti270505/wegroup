let allPosts = [];
let sortType = "newest";

async function createPost() {

    const postInput = document.getElementById("postInput");
    const imageInput = document.getElementById("imageInput");
    const content = postInput.value.trim();

    if (!content) {
        alert("Post cannot be empty!");
        return;
    }

    const formData = new FormData();
    formData.append("content", content);

    if (imageInput.files[0]) {
        formData.append("image", imageInput.files[0]);
    }

    try {
        await api("/posts", "POST", formData);

        postInput.value = "";
        imageInput.value = "";
        document.getElementById("preview").style.display = "none";
        updateCounter();
        loadPosts();

    } catch (error) {
        alert(error.message);
    }
}

async function loadPosts() {

    if (!document.getElementById("postsContainer")) return;

    try {
        allPosts = await api("/posts");
        renderPosts();
        updateStats();
    } catch (error) {
        console.log(error);
        alert("Failed to load posts");
    }
}

function renderPosts() {

    const posts = [...allPosts].reverse();

    if (sortType === "liked") {
        posts.sort((a, b) => b.likeCount - a.likeCount);
    }

    document.getElementById("postsContainer").innerHTML = posts.map((post) => `
        <div class="post" id="post-${post._id}">

            <div class="post-header">
                <img src="${avatarUrl(post.username)}" class="avatar">
                <div>
                    <h3>${escapeHtml(post.username)}</h3>
                    <small>${escapeHtml(post.time)}</small>
                </div>
            </div>

            ${post.image ? `<img src="${escapeHtml(post.image)}" class="post-image">` : ""}

            <p class="post-content">${escapeHtml(post.content)}</p>

            <div class="post-actions">
                <button onclick="likePost('${post._id}')">❤️ ${post.likeCount}</button>
                <button onclick="toggleCommentBox('${post._id}')">💬 Comment</button>
                <button onclick="sharePost('${post._id}')">📤 Share</button>
                <button data-name="${escapeHtml(post.username)}"
                        onclick="followUser(this.dataset.name)">➕ Follow</button>
            </div>

            <div id="commentBox-${post._id}" class="comment-box" style="display:none;">
                <input type="text" placeholder="Write comment..." id="commentInput-${post._id}">
                <button onclick="addComment('${post._id}')">Post</button>
                <div class="comments-list">
                    ${post.comments.map((c) => `
                        <p><strong>${escapeHtml(c.username)}</strong>: ${escapeHtml(c.text)}</p>
                    `).join("")}
                </div>
            </div>
        </div>
    `).join("");
}

function sortPosts(type) {
    sortType = type;
    renderPosts();
}

function updateStats() {
    const total = document.getElementById("totalPosts");
    if (total) total.innerText = allPosts.length;
}

async function likePost(postId) {
    try {
        await api(`/posts/like/${postId}`, "PUT");
        loadPosts();
    } catch (error) {
        alert(error.message);
    }
}

function toggleCommentBox(postId) {
    const box = document.getElementById(`commentBox-${postId}`);
    box.style.display = box.style.display === "none" ? "block" : "none";
}

async function addComment(postId) {

    const text = document.getElementById(`commentInput-${postId}`).value.trim();

    if (!text) {
        alert("Comment empty");
        return;
    }

    try {
        await api(`/posts/comment/${postId}`, "PUT", { text });
        loadPosts();
    } catch (error) {
        alert(error.message);
    }
}

function sharePost(postId) {
    const link = new URL(`dashboard.html#post-${postId}`, window.location.href);
    navigator.clipboard.writeText(link.href);
    alert("Post link copied!");
}

async function followUser(username) {
    try {
        const data = await api("/users/follow", "PUT", { targetUserName: username });
        localStorage.setItem("currentUser", JSON.stringify(data.currentUser));
        alert(data.message);
    } catch (error) {
        alert(error.message);
    }
}

function loadSavedPosts() {
    const container = document.getElementById("savedPostsContainer");
    if (container) container.innerHTML = "<p>Saved posts feature coming soon ⭐</p>";
}

async function loadSuggestedUsers() {

    const container = document.getElementById("suggestedUsers");
    if (!container) return;

    try {
        const users = await api("/users/all");
        const me = getCurrentUser() || {};

        container.innerHTML = users
            .filter((user) => user.name !== me.name)
            .map((user) => `
                <div class="suggest-user">
                    <img src="${avatarUrl(user.name)}" class="avatar">
                    <p>${escapeHtml(user.name)}</p>
                </div>
            `).join("");

    } catch (error) {
        console.log(error);
    }
}

async function loadExplorePosts() {

    const container = document.getElementById("explorePosts");
    if (!container) return;

    try {
        const posts = await api("/posts");

        container.innerHTML = posts.map((post) => `
            <div class="post">
                <div class="post-header">
                    <img src="${avatarUrl(post.username)}" class="avatar">
                    <h3>${escapeHtml(post.username)}</h3>
                </div>
                <p>${escapeHtml(post.content)}</p>
                <small>${escapeHtml(post.time)}</small>
            </div>
        `).join("");

    } catch (error) {
        console.log(error);
    }
}

async function searchUsers() {

    const query = document.getElementById("userSearchInput").value.trim();
    const container = document.getElementById("searchResults");

    if (!query) {
        container.innerHTML = "";
        return;
    }

    try {
        const users = await api(`/users/search/users?query=${encodeURIComponent(query)}`);

        container.innerHTML = users.map((user) => `
            <div class="search-user">
                <img src="${avatarUrl(user.name)}" class="avatar">
                <div><h3>${escapeHtml(user.name)}</h3></div>
                <button onclick="visitProfile('${user._id}')">Visit</button>
            </div>
        `).join("");

    } catch (error) {
        console.log(error);
    }
}

function visitProfile(id) {
    localStorage.setItem("visitProfileId", id);
    window.location.href = "visitProfile.html";
}
