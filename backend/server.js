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
  category TEXT DEFAULT 'General',
  type TEXT DEFAULT 'expense',
  date TEXT
);
`);

// Adds the new columns if your old database doesn't have them
for (const col of ["type TEXT DEFAULT 'expense'", "date TEXT"]) {
  try { db.exec(`ALTER TABLE expenses ADD COLUMN ${col}`); } catch (e) {}
}

const today = () => new Date().toISOString().split("T")[0];

// Add transaction
app.post("/expenses", (req, res) => {
  const { title, amount, category } = req.body;
  const type = req.body.type || "expense";
  const date = req.body.date || today();
  if (!title || typeof amount !== "number")
    return res.status(400).json({ error: "title and numeric amount required" });
  if (!["income", "expense"].includes(type))
    return res.status(400).json({ error: "type must be income or expense" });
  const r = db.prepare(
    "INSERT INTO expenses (title, amount, category, type, date) VALUES (?, ?, ?, ?, ?)"
  ).run(title, amount, category || "General", type, date);
  res.status(201).json({ id: r.lastInsertRowid, title, amount, category, type, date });
});

// Get all (optional: /expenses?category=Food or ?type=income)
app.get("/expenses", (req, res) => {
  const { category, type } = req.query;
  let sql = "SELECT * FROM expenses WHERE 1=1";
  const params = [];
  if (category) { sql += " AND category = ?"; params.push(category); }
  if (type) { sql += " AND type = ?"; params.push(type); }
  sql += " ORDER BY date DESC, id DESC";
  res.json(db.prepare(sql).all(...params));
});

// Update
app.put("/expenses/:id", (req, res) => {
  const { title, amount, category } = req.body;
  const r = db.prepare(
    "UPDATE expenses SET title = ?, amount = ?, category = ?, type = COALESCE(?, type), date = COALESCE(?, date) WHERE id = ?"
  ).run(title, amount, category, req.body.type ?? null, req.body.date ?? null, req.params.id);
  if (r.changes === 0) return res.status(404).json({ error: "Expense not found" });
  res.json({ message: "Updated" });
});

// Delete
app.delete("/expenses/:id", (req, res) => {
  const r = db.prepare("DELETE FROM expenses WHERE id = ?").run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ error: "Expense not found" });
  res.json({ message: "Deleted" });
});

// Total spending per category (expenses only)
app.get("/summary", (req, res) => {
  const rows = db.prepare(
    "SELECT category, SUM(amount) AS total FROM expenses WHERE type = 'expense' GROUP BY category"
  ).all();
  res.json(rows);
});

app.listen(3000, () => console.log("Server running on port 3000"));
