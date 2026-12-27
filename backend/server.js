process.loadEnvFile();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "learning_platform"
});

db.connect(function (err) {
    if (err) {
        console.log("MySQL error", err);
    } else {
        console.log("MySQL connected");
    }
});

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

app.listen(3000, function () {
    console.log("Server running on http://localhost:3000");
});