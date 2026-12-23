function startApp() {
    window.location.href = "login.html";
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        try {
            const data = await api("/users/login", "POST", {
                email: document.getElementById("loginEmail").value,
                password: document.getElementById("loginPassword").value
            });

            localStorage.setItem("token", data.token);
            localStorage.setItem("currentUser", JSON.stringify(data.user));
            window.location.href = "dashboard.html";

        } catch (error) {
            document.getElementById("loginError").innerText = error.message;
        }
    });
}

const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        try {
            const data = await api("/users/signup", "POST", {
                name: document.getElementById("name").value,
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            });

            alert(data.message);
            window.location.href = "login.html";

        } catch (error) {
            document.getElementById("signupError").innerText = error.message;
        }
    });
}
