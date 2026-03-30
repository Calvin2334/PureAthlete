// ===============================
// 1. Get token
// ===============================
const token = localStorage.getItem("token");

// If no token → redirect to login
if (!token) {
    window.location.href = "index.html";
}

// ===============================
// 2. Load user info
// ===============================
loadUser();

async function loadUser() {
    try {
        const res = await fetch("http://localhost:3000/me", {
            method: "GET",
            headers: { "Authorization": token }
        });

        const data = await res.json();

        // Token invalid → redirect to login
        if (!res.ok) {
            localStorage.removeItem("token");
            window.location.href = "index.html";
            return;
        }

        // Show welcome message
        document.getElementById("welcome-text").textContent =
            `Welcome, ${data.username}!`;

    } catch (err) {
        console.error("Error loading profile:", err);
        localStorage.removeItem("token");
        window.location.href = "index.html";
    }
}

// ===============================
// 3. Navigation
// ===============================
function goToProfile() {
    window.location.href = "profile.html";
}

function goToWorkouts() {
    window.location.href = "workouts.html";
}

function goToStats() {
    alert("Stats page coming soon");
}

function goToMessages() {
    alert("Messages coming soon");
}

function goToSettings() {
     window.location.href = "settings.html";
}

// ===============================
// 4. Logout
// ===============================
function logout() {
    localStorage.removeItem("token");
    window.location.href = "index.html";
}
