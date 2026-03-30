const token = localStorage.getItem('token');

if (!token) {
    window.location.href = "/index.html";
}

document.getElementById("add-workout-btn").addEventListener("click", addWorkout);
loadWorkouts();

// Add workout
async function addWorkout() {
    const name = document.getElementById("w-name").value;
    const type = document.getElementById("w-type").value;
    const duration = document.getElementById("w-duration").value;
    const weight = document.getElementById("w-weight").value;
    const notes = document.getElementById("w-notes").value;

    const res = await fetch("http://localhost:3000/workouts", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token
        },
        body: JSON.stringify({ name, type, duration, weight, notes })
    });

    const data = await res.json();
    alert(data.message);

    loadWorkouts();
}

// Load workouts
async function loadWorkouts() {
    const res = await fetch("http://localhost:3000/workouts", {
        method: "GET",
        headers: { "Authorization": token }
    });

    const workouts = await res.json();
    const list = document.getElementById("workout-list");
    list.innerHTML = "";

    workouts.forEach(w => {
        const div = document.createElement("div");
        div.className = "workout-card";

        div.innerHTML = `
            <h3>${w.name}</h3>
            <p>Type: ${w.type || "N/A"}</p>
            <p>Duration: ${w.duration || "N/A"}</p>
            <p>Weight: ${w.weight || "N/A"}</p>
            <p>Notes: ${w.notes || ""}</p>
            <button class="delete-btn" onclick="deleteWorkout(${w.id})">Delete</button>
        `;

        list.appendChild(div);
    });
}

// DELETE WORKOUT
async function deleteWorkout(id) {
    const res = await fetch(`http://localhost:3000/workouts/${id}`, {
        method: "DELETE",
        headers: { "Authorization": token }
    });

    const data = await res.json();
    alert(data.message);

    loadWorkouts();


}
function goBack(){
    window.location.href ="dashboard.html";
}
