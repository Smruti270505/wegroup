function previewImage() {
    const file = document.getElementById("imageInput").files[0];
    const preview = document.getElementById("preview");

    if (file) {
        preview.src = URL.createObjectURL(file);
        preview.style.display = "block";
    }
}

function updateCounter() {
    const postInput = document.getElementById("postInput");
    if (!postInput) return;
    document.getElementById("charCount").innerText = postInput.value.length + " / 200";
}

function searchPosts() {
    const searchText = document.getElementById("searchInput").value.toLowerCase();

    document.querySelectorAll(".post").forEach((post) => {
        const match = post.textContent.toLowerCase().includes(searchText);
        post.style.display = match ? "block" : "none";
    });
}

function toggleDarkMode() {
    const dark = document.body.classList.toggle("dark-mode");
    localStorage.setItem("theme", dark ? "dark" : "light");
}

async function saveBio() {
    try {
        const user = await api("/users/me", "PUT", {
            bio: document.getElementById("bioInput").value
        });
        localStorage.setItem("currentUser", JSON.stringify(user));
        alert("Bio updated!");
    } catch (error) {
        alert(error.message);
    }
}

function resetApp() {
    if (!confirm("Clear saved settings and log out?")) return;
    localStorage.clear();
    window.location.href = "login.html";
}
