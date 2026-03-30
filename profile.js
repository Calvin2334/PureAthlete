console.log("PROFILE.JS LOADED");
// Check token
const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "index.html";
}

// Load profile
loadProfile();

async function loadProfile() {
    const res = await fetch("http://localhost:3000/me", {
        method: "GET",
        headers: { Authorization: token }
    });

    const data = await res.json();

    if (!res.ok) {
        localStorage.removeItem("token");
        window.location.href = "index.html";
        return;
    }

    document.getElementById("profile-username").textContent = data.username;
    document.getElementById("profile-bio").textContent = data.bio || "No bio yet.";
    document.getElementById("profile-pic").src = data.profile_pic || "default-pfp.png";
}


// Back button
function goBack() {
    window.location.href = "dashboard.html";

}

function gotoSettings(){
    window.location.href = "settings.html";
}