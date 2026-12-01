
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Test route
app.get("/api", (req, res) => {
    res.send("Task Management API is Running!");
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
    db.query("SELECT * FROM tasks ORDER BY id DESC", (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});

// Add task
app.post("/api/tasks", (req, res) => {
    const { title, description, due_date } = req.body;

    const sql = "INSERT INTO tasks (title, description, due_date) VALUES (?, ?, ?)";

    db.query(sql, [title, description, due_date || null], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json({
            message: "Task added successfully!",
            id: result.insertId
        });
    });
});

// Delete task
app.delete("/api/tasks/:id", (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM tasks WHERE id = ?", [id], (err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json({ message: "Task deleted successfully!" });
    });
});

// Update task status

app.put("/api/tasks/:id", (req, res) => {
    const { title, description, due_date, status } = req.body;
    const id = req.params.id;

    const sql = `
        UPDATE tasks
        SET title = ?, description = ?, due_date = ?, status = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [title, description, due_date || null, status, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Task updated successfully!" });
        }
    );
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
