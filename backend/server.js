const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database("expenses.db");
db.exec(`
CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT DEFAULT 'General'
);
`);

// Add expense
app.post("/expenses", (req, res) => {
  const { title, amount, category } = req.body;
  if (!title || typeof amount !== "number")
    return res.status(400).json({ error: "title and numeric amount required" });
  const r = db.prepare("INSERT INTO expenses (title, amount, category) VALUES (?, ?, ?)")
    .run(title, amount, category || "General");
  res.status(201).json({ id: r.lastInsertRowid, title, amount, category });
});

// Get all expenses (optional: /expenses?category=Food)
app.get("/expenses", (req, res) => {
  const { category } = req.query;
  const rows = category
    ? db.prepare("SELECT * FROM expenses WHERE category = ?").all(category)
    : db.prepare("SELECT * FROM expenses").all();
  res.json(rows);
});

// Update expense
app.put("/expenses/:id", (req, res) => {
  const { title, amount, category } = req.body;
  const r = db.prepare("UPDATE expenses SET title = ?, amount = ?, category = ? WHERE id = ?")
    .run(title, amount, category, req.params.id);
  if (r.changes === 0) return res.status(404).json({ error: "Expense not found" });
  res.json({ message: "Updated" });
});

// Delete expense
app.delete("/expenses/:id", (req, res) => {
  const r = db.prepare("DELETE FROM expenses WHERE id = ?").run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ error: "Expense not found" });
  res.json({ message: "Deleted" });
});

// Total spending per category
app.get("/summary", (req, res) => {
  const rows = db.prepare(
    "SELECT category, SUM(amount) AS total FROM expenses GROUP BY category"
  ).all();
  res.json(rows);
});

app.listen(3000, () => console.log("Server running on port 3000"));
