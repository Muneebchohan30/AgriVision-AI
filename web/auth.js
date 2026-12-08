const API_BASE = "http://127.0.0.1:8000";

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const heading = document.getElementById("heading");
const subtitle = document.getElementById("subtitle");
const message = document.getElementById("message");

function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "#16834a" : "#bd3838";
}

function setMode(mode) {
    const isLogin = mode === "login";

    loginForm.hidden = !isLogin;
    signupForm.hidden = isLogin;
    loginTab.classList.toggle("active", isLogin);
    signupTab.classList.toggle("active", !isLogin);

    heading.textContent = isLogin ? "Welcome Back" : "Create Your Account";
    subtitle.textContent = isLogin
        ? "Login to access your plant health dashboard."
        : "Join AgriVision AI and protect your crops.";

    showMessage("");
}

loginTab.addEventListener("click", () => setMode("login"));
signupTab.addEventListener("click", () => setMode("signup"));

async function sendRequest(endpoint, data) {
    const response = await fetch(`${API_BASE}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(result.detail || "Something went wrong. Please try again.");
    }

    return result;
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = loginForm.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "Logging in...";
    showMessage("");

    try {
        await sendRequest("login", {
            email: document.getElementById("loginEmail").value.trim(),
            password: document.getElementById("loginPassword").value
        });

        showMessage("Login successful! Opening dashboard...", true);
        window.location.href = "dashboard.html";
    } catch (error) {
        showMessage(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Login to Dashboard →";
    }
});

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.");
        return;
    }

    const button = signupForm.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "Creating account...";
    showMessage("");

    try {
        await sendRequest("signup", {
            name: document.getElementById("signupName").value.trim(),
            email: document.getElementById("signupEmail").value.trim(),
            password: password
        });

        showMessage("Account created successfully! Opening dashboard...", true);
        window.location.href = "dashboard.html";
    } catch (error) {
        showMessage(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Create My Account →";
    }
});

async function checkExistingSession() {
    try {
        const response = await fetch(`${API_BASE}/auth/me`, {
            credentials: "include"
        });

        if (response.ok) {
            window.location.href = "dashboard.html";
        }
    } catch (error) {
        showMessage("Cannot connect to server. Please start the backend.");
    }
}

checkExistingSession();

