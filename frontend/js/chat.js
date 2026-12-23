const GROUP = "Global Chat";

const socket = io(API_URL, {
    auth: { token: localStorage.getItem("token") }
});

const currentUser = getCurrentUser() || {};
const messageInput = document.getElementById("messageInput");
const messagesBox = document.getElementById("messages");
const userList = document.getElementById("userList");

let selected = GROUP;     // the open conversation
let typingTimer;

socket.on("connect_error", (error) => {
    if (error.message === "Please login again") logout();
});

function findCard(name) {
    return [...userList.children].find((card) => card.dataset.name === name);
}

// Which conversation a message belongs to
function conversationOf(m) {
    if (m.receiver === GROUP) return GROUP;
    return m.sender === currentUser.name ? m.receiver : m.sender;
}

function messageHtml(m) {
    return `
        <div class="message ${m.sender === currentUser.name ? "mine" : ""}" data-id="${escapeHtml(m._id)}">
            <strong>${escapeHtml(m.sender)}:</strong> ${escapeHtml(m.text)}
        </div>
    `;
}

async function openChat(name) {
    selected = name;
    messagesBox.innerHTML = "";
    document.getElementById("chatTitle").innerText = name;
    document.getElementById("typingIndicator").innerText = "";

    [...userList.children].forEach((card) => {
        card.classList.toggle("active-user", card.dataset.name === name);
    });
    findCard(name)?.classList.remove("unread");

    // Keep the newest message in view
    const scrollDown = () => { messagesBox.scrollTop = messagesBox.scrollHeight; };

    try {
        const history = await api(`/messages/${encodeURIComponent(name)}`);
        if (selected !== name) return;   // user already switched

        // Skip anything that arrived live while history was loading
        const shown = new Set([...messagesBox.children].map((el) => el.dataset.id));
        messagesBox.insertAdjacentHTML("afterbegin",
            history.filter((m) => !shown.has(m._id)).map(messageHtml).join(""));
        scrollDown();

    } catch (error) {
        console.log(error);
    }
}

function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    // The server saves the message and adds the sender's name
    socket.emit("sendMessage", { to: selected, message });
    messageInput.value = "";
}

socket.on("receiveMessage", (m) => {
    const conversation = conversationOf(m);

    if (conversation === selected) {
        messagesBox.insertAdjacentHTML("beforeend", messageHtml(m));
        messagesBox.scrollTop = messagesBox.scrollHeight;
    } else if (m.sender !== currentUser.name) {
        findCard(conversation)?.classList.add("unread");
    }
});

socket.on("onlineUsers", (users) => {
    document.getElementById("onlineUsers").innerHTML =
        users.map((user) => `<div>🟢 ${escapeHtml(user)}</div>`).join("");
});

messageInput.addEventListener("input", () => socket.emit("typing", { to: selected }));

messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
});

socket.on("userTyping", ({ from, to }) => {
    const conversation = to === GROUP ? GROUP : from;
    if (conversation !== selected) return;

    const indicator = document.getElementById("typingIndicator");
    indicator.innerText = `${from} is typing...`;

    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => { indicator.innerText = ""; }, 2000);
});

async function loadUsers() {
    try {
        const users = await api("/users/all");
        const names = [GROUP, ...users
            .map((user) => user.name)
            .filter((name) => name !== currentUser.name)];

        userList.innerHTML = names.map((name) => `
            <div class="user-card" data-name="${escapeHtml(name)}"
                 onclick="openChat(this.dataset.name)">
                ${name === GROUP ? "👥" : "👤"} ${escapeHtml(name)}
            </div>
        `).join("");

        openChat(GROUP);

    } catch (error) {
        console.log(error);
    }
}

loadUsers();
