// server.js
require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());
const multer = require('multer');
const upload = multer({ dest: 'uploads/'});

app.use(express.static(__dirname));
app.use('/uploads', express.static('uploads'));


const pool = require('./db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');


// HEALTH CHECK
app.get('/', (req, res) => {
    res.send('Welcome to PureAthletics API!');
});

// SIGNUP
app.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'username and password required' });
        }

        const [rows] = await pool.query(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );

        if (rows.length > 0) {
            return res.status(400).json({ error: 'username already taken' });
        }

        const password_hash = await bcrypt.hash(password, 10);
        const token = uuidv4();

        await pool.query(
            'INSERT INTO users (username, password_hash, token) VALUES (?, ?, ?)',
            [username, password_hash, token]
        );

        return res.json({ username, token });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'internal server error' });
    }
});

// LOGIN
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'username and password required' });
        }

        const [rows] = await pool.query(
            'SELECT id, username, password_hash FROM users WHERE username = ?',
            [username]
        );

        if (rows.length === 0) {
            return res.status(400).json({ error: 'invalid credentials' });
        }

        const user = rows[0];
        const ok = await bcrypt.compare(password, user.password_hash);

        if (!ok) {
            return res.status(400).json({ error: 'invalid credentials' });
        }

        const token = uuidv4();
        await pool.query(
            'UPDATE users SET token = ? WHERE id = ?',
            [token, user.id]
        );

        return res.json({ username, token });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'internal server error' });
    }
});

// TOKEN USER HELPER
async function getUserFromToken(auth) {
    if (!auth) return null;

    const [rows] = await pool.query(
        "SELECT id, username FROM users WHERE token = ?",
        [auth]
    );

    return rows.length > 0 ? rows[0] : null;
}

// GET PROFILE /me
app.get('/me', async (req, res) => {
    try {
        const auth = req.headers['authorization'];
        if (!auth) return res.status(401).json({ error: 'missing auth token' });

        const [rows] = await pool.query(
            'SELECT id, username, bio, profile_pic, created_at FROM users WHERE token = ?',
            [auth]
        );

        if (rows.length === 0) {
            return res.status(401).json({ error: 'invalid token' });
        }

        return res.json(rows[0]);

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'internal server error' });
    }
});

// CREATE WORKOUT
app.post('/workouts', async (req, res) => {
    try {
        const auth = req.headers['authorization'];
        const user = await getUserFromToken(auth);

        if (!user) {
            return res.status(401).json({ error: "invalid token" });
        }

        const { name, type, duration, weight, notes } = req.body;

        if (!name) {
            return res.status(400).json({ error: "name is required" });
        }

        await pool.query(
            "INSERT INTO workouts (user_id, name, type, duration, weight, notes) VALUES (?, ?, ?, ?, ?, ?)",
            [user.id, name, type, duration, weight, notes]
        );

        return res.json({ message: "Workout added!" });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// GET WORKOUTS
app.get('/workouts', async (req, res) => {
    try {
        const auth = req.headers['authorization'];
        const user = await getUserFromToken(auth);

        if (!user) {
            return res.status(401).json({ error: "invalid token" });
        }

        const [rows] = await pool.query(
            "SELECT * FROM workouts WHERE user_id = ? ORDER BY created_at DESC",
            [user.id]
        );

        return res.json(rows);

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// DELETE WORKOUT
app.delete('/workouts/:id', async (req, res) => {
    try {
        const auth = req.headers['authorization'];
        const user = await getUserFromToken(auth);

        if (!user) {
            return res.status(401).json({ error: "invalid token" });
        }

        const workoutId = req.params.id;

        await pool.query(
            "DELETE FROM workouts WHERE id = ? AND user_id = ?",
            [workoutId, user.id]
        );

        return res.json({ message: "Workout deleted!" });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// UPDATE USERNAME
app.put("/update-username", async (req, res) => {
    const token = req.headers.authorization;
    const { username } = req.body;

    try {
        const [result] = await pool.query(
            "UPDATE users SET username = ? WHERE token = ?",
            [username, token]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({ error: "Invalid token" });
        }

        res.json({ message: "Username updated!" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update username" });
    }
});



//Update Password
app.put("/update-password", async(req,res)=>{
    const token = req.headers.authorization;
    const {password} = req.body;

    const password_hash = await bcrypt.hash(password, 10);

    try{
        await pool.query("UPDATE users SET password_hash = ? WHERE token = ?", [password_hash, token]);
        res.json({message: "Password updated!"});
    }catch(err){
        res.status(500).json({error: "Failed to update password"});
    }
});

//Update Bio
app.put("/update-bio", async (req,res)=> {
    const token = req.headers.authorization;
    const {bio} = req.body;

    try{
        await pool.query("UPDATE users SET bio = ? WHERE token = ?", [bio, token]);
        res.json({message: "Bio updated!"});
    }catch(err){
        res.status(500).json({error: "Failed to Update bio"});
    }
});


// Delete Account 
app.delete("/delete-account", async (req, res) => {
    const token = req.headers.authorization;

    try {
        const [rows] = await pool.query(
            "SELECT id FROM users WHERE token = ?", [token]
        );

        if (rows.length === 0) {
            return res.status(400).json({ error: "Invalid token" });
        }

        const userId = rows[0].id;

        // Delete user 
        await pool.query("DELETE FROM users WHERE id = ?", [userId]);

        return res.json({ message: "Account deleted successfully." });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to delete account" });
    }
});

//profile pic 
app.put("/update-profile-pic", upload.single("profile_pic"), async(req,res)=>{
    const token = req.headers.authorization;
    const picPath = "/uploads/" + req.file.filename;

    try{
        await pool.query("UPDATE users SET profile_pic = ? WHERE token = ?", [picPath, token]);
        res.json({message: "Profile picture updated!"});
    } catch(err){
        res.status(500).json({error: "Failed to update picture"})
    }
})



// START SERVER
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
