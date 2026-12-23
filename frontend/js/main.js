// Runs what each page needs

async function loadProfile() {
    try {
        const user = await api("/users/me");

        document.getElementById("profileName").innerText = user.name;
        document.getElementById("profileEmail").innerText = user.email;
        document.getElementById("profileBio").innerText = user.bio || "No bio yet";
        document.getElementById("followersCount").innerText = user.followers.length;
        document.getElementById("followingCount").innerText = user.following.length;

    } catch (error) {
        console.log(error);
        alert("Failed to load profile");
    }
}

if (localStorage.getItem("token")) {

    const me = getCurrentUser() || {};

    document.querySelectorAll("#username").forEach((element) => {
        element.innerText = me.name || "";
    });

    if (document.getElementById("profileName")) loadProfile();

    const bioInput = document.getElementById("bioInput");
    if (bioInput) bioInput.value = me.bio || "";

    loadPosts();
    loadExplorePosts();
    loadSuggestedUsers();
    loadSavedPosts();
    loadNotifications();
}
