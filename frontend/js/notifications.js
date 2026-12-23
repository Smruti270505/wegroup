function showNotifications() {
    document.getElementById("notificationPanel").classList.toggle("show-notifications");
}

async function loadNotifications() {

    const panel = document.getElementById("notificationPanel");
    if (!panel) return;

    try {
        const notifications = await api("/users/notifications");

        panel.innerHTML = "<h3>Notifications</h3>" +
            notifications.map((n) => `<p>${escapeHtml(n.message)}</p>`).join("");

        document.getElementById("notificationCount").innerText = notifications.length;

    } catch (error) {
        console.log(error);
    }
}
