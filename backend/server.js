process.loadEnvFile();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "learning_platform",allowPublicKeyRetrieval: true
});

console.log("MySQL pool ready");

const app = express();
app.use(cors());
app.use(express.json());

let notes = [];

app.get("/", function (req, res) {
    res.send("Server running");
});
app.get("/notes", function (req, res) {
    db.query("SELECT * FROM notes", function (err, results) {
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
        "INSERT INTO notes (title, content) VALUES (?, ?)",
        [note.title, note.content],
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
    db.query("DELETE FROM notes", function (err, result) {
        if (err) {
            res.json({ error: err.message });
        } else {
            res.json({ message: "All notes deleted" });
        }
    });
});
app.listen(3000, function () {
    console.log("Server running on http://localhost:3000");
});