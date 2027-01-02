try { process.loadEnvFile(); } 
catch (e) {}
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const upload = multer();
const path = require("path");
const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "learning_platform",
    port: process.env.DB_PORT || 3306,
    allowPublicKeyRetrieval: true,
    ssl: process.env.DB_HOST ? { rejectUnauthorized: true } : undefined
});
console.log("MySQL pool ready");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));
let notes = [];

app.get("/notes", function (req, res) {
    db.query("SELECT * FROM notes WHERE user_id = ? OR user_id IS NULL", [req.query.userId || 0], function (err, results) {
        if (err) {
            res.json({ error: err.message });
        } else {
            res.json(results);
        }
    });
});

app.post("/notes", function (req, res) {
    const note = req.body;
   db.query(
        "INSERT INTO notes (title, content, user_id) VALUES (?, ?, ?)",
        [note.title, note.content, note.userId || null],
        function (err, result) {
            if (err) {
                res.json({ error: err.message });
            } else {
                res.json({ message: "Note saved in MySQL" });
            }
        }
    );
});
app.delete("/notes/:id", function (req, res) {
    db.query(
        "DELETE FROM notes WHERE id = ?",
        [req.params.id],
        function (err, result) {
            if (err) {
                res.json({ error: err.message });
            } else {
                res.json({ message: "Note deleted" });
            }
        }
    );
});
app.put("/notes/:id", function (req, res) {
    db.query(
        "UPDATE notes SET title = ?, content = ? WHERE id = ?",
        [req.body.title, req.body.content, req.params.id],
        function (err, result) {
            if (err) {
                res.json({ error: err.message });
            } else {
                res.json({ message: "Note updated" });
            }
        }
    );
});
app.delete("/notes", function (req, res) {
    db.query("DELETE FROM notes WHERE user_id = ?", [req.query.userId || 0], function (err, result) {
        if (err) {
            res.json({ error: err.message });
        } else {
            res.json({ message: "All notes deleted" });
        }
    });
});
app.post("/register", async function (req, res) {
    const hash = await bcrypt.hash(req.body.password, 10);
    db.query(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
        [req.body.name, req.body.email, hash],
        function (err, result) {
            if (err) {
                res.json({ error: err.message });
            } else {
                res.json({ message: "Registered", id: result.insertId });
            }
        }
    );
});
app.post("/login", function (req, res) {
    db.query(
        "SELECT * FROM users WHERE email = ?",
        [req.body.email],
        async function (err, rows) {
            if (err || rows.length === 0) {
                res.json({ error: "Invalid email or password" });
                return;
            }
            const ok = await bcrypt.compare(req.body.password, rows[0].password_hash);
            if (!ok) {
                res.json({ error: "Invalid email or password" });
            } else {
                res.json({ message: "Login success", id: rows[0].id, name: rows[0].name });
            }
        }
    );
});
app.post("/upload-pdf", upload.single("pdf"), async function (req, res) {
    try {
        const data = await pdfParse(req.file.buffer);
        db.query(
            "INSERT INTO notes (title, content, user_id) VALUES (?, ?, ?)",
            [req.file.originalname, data.text, req.body.userId || null],
            function (err, result) {
                if (err) {
                    res.json({ error: err.message });
                } else {
                    res.json({ message: "PDF saved as note" });
                }
            }
        );
    } catch (e) {
        res.json({ error: e.message });
    }
});
app.post("/quiz-score", function (req, res) {
    db.query(
        "INSERT INTO quiz_scores (user_id, score, total) VALUES (?, ?, ?)",
        [req.body.userId || null, req.body.score, req.body.total],
        function (err, result) {
            if (err) {
                res.json({ error: err.message });
            } else {
                res.json({ message: "Score saved" });
            }
        }
    );
});
app.get("/quiz-score", function (req, res) {
    db.query(
        "SELECT score, total FROM quiz_scores WHERE user_id = ? ORDER BY id DESC LIMIT 1",
        [req.query.userId || 0],
        function (err, rows) {
            if (err) {
                res.json({ error: err.message });
            } else {
                res.json(rows[0] || { score: 0, total: 0 });
            }
        }
    );
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, function () {
    console.log("Server running on port " + PORT);
});