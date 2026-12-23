async function loadVisitProfile() {
    try {
        const id = localStorage.getItem("visitProfileId");
        const user = await api(`/users/${encodeURIComponent(id)}`);

        document.getElementById("visitAvatar").src = avatarUrl(user.name);
        document.getElementById("visitName").innerText = user.name;
        document.getElementById("visitEmail").innerText = user.bio;
        document.getElementById("visitFollowers").innerText = user.followers.length;
        document.getElementById("visitFollowing").innerText = user.following.length;

    } catch (error) {
        console.log(error);
        document.getElementById("visitName").innerText = "User not found";
    }
}

loadVisitProfile();
