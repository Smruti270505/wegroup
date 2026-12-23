// Loaded first on every page

// After deploying the backend, paste its address here (no "/" at the end)
const LIVE_API_URL = "https://wegroup-tiyx.onrender.com";

// Uses your own computer's backend when you run the app locally
const API_URL = ["", "localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : LIVE_API_URL;

// Turns user text into plain text, so it can't run as code
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function avatarUrl(name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}`;
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("currentUser"));
    } catch (error) {
        return null;
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// fetch() with the login token, which also reports errors
async function api(path, method = "GET", body) {

    const headers = {};
    const token = localStorage.getItem("token");

    if (token) headers.Authorization = `Bearer ${token}`;

    if (body && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
    }

    const response = await fetch(API_URL + path, { method, headers, body });
    const data = await response.json();

    if (!response.ok) {
        if (response.status === 401 && token) logout();
        throw new Error(data.message || "Request failed");
    }

    return data;
}

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

// Pages that need a login
// Some hosts drop ".html" from addresses, so compare without it
const publicPages = ["", "index", "login", "signup"];
const pageName = window.location.pathname.split("/").pop().replace(".html", "");

if (!publicPages.includes(pageName) && !localStorage.getItem("token")) {
    window.location.href = "login.html";
}