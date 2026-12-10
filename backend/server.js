const express = require("express");
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "notes",
  user: process.env.DB_USER || "notes",
  password: process.env.DB_PASSWORD || "notes",
});

const app = express();
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/notes", async (_req, res) => {
  const { rows } = await pool.query("SELECT id, text FROM notes ORDER BY id DESC");
  res.json(rows);
});

app.post("/api/notes", async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) return res.status(400).json({ error: "text required" });
  const { rows } = await pool.query(
    "INSERT INTO notes (text) VALUES ($1) RETURNING id, text", [text]);
  res.status(201).json(rows[0]);
});

// wait for the DB, create table, then start
async function start() {
  for (let i = 0; i < 30; i++) {
    try {
      await pool.query("CREATE TABLE IF NOT EXISTS notes (id SERIAL PRIMARY KEY, text TEXT NOT NULL)");
      break;
    } catch (e) {
      console.log("DB not ready, retrying...", e.message);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  app.listen(3000, () => console.log("backend on :3000"));
}
start();
