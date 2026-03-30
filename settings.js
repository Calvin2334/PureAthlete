
const token = localStorage.getItem("token");
if(!token) window.location.href = "index.html";


//load saved theme
if (localStorage.getItem('theme')=== "dark"){
    document.body.classList.add("dark");
    document.getElementById("dark-toggle").checked =true;
}

// Toggle Dark Mode
document.getElementById("dark-toggle").addEventListener("change", function(){
    if (this.checked){
        document.body.classList.add("dark");
        localStorage.setItem("theme", "dark");
    } else{
        document.body.classList.remove("dark");
        localStorage.setItem("theme", "light");

    }
});

// Update Username
async function updateUsername() {
    const newUsername = document.getElementById("new-username").value;

    const res = await fetch("http://localhost:3000/update-username", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token
        },
        body: JSON.stringify({ username: newUsername })
    });

    const data = await res.json();
    alert(data.message);
    loadProfile();
}

// Update Password
async function updatePassword() {
    const newPassword = document.getElementById("new-password").value;

    const res = await fetch("http://localhost:3000/update-password", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token
        },
        body: JSON.stringify({ password: newPassword })
    });

    const data = await res.json();
    alert(data.message);
}

// Update Bio
async function updateBio() {
    const newBio = document.getElementById("new-bio").value;

    const res = await fetch("http://localhost:3000/update-bio", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token
        },
        body: JSON.stringify({ bio: newBio })
    });

    const data = await res.json();
    alert(data.message);
    loadProfile();
}

// Update profile picture
async function updateProfilePic() {
    const fileInput = document.getElementById("new-pic");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please choose a picture before uploading.");
        return;
    }

    const formData = new FormData();
    formData.append("profile_pic", file);

    const res = await fetch("http://localhost:3000/update-profile-pic", {
        method: "PUT",
        headers: { Authorization: token },
        body: formData
    });

    const data = await res.json();
    alert(data.message);
    loadProfile();
}

// Delete account
async function deleteAccount() {
    if (!confirm("Are you sure? This can't be undone.")) return;

    const res = await fetch("http://localhost:3000/delete-account", {
        method: "DELETE",
        headers: { Authorization: token }
    });

    const data = await res.json();
    alert(data.message);

    localStorage.removeItem("token");
    window.location.href = "index.html";
}

// Back button
function goBack() {
    window.location.href = "dashboard.html";

}