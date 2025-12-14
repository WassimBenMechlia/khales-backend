import express, { Request, Response } from "express";
import dotenv from "dotenv";
// Switch from SQLite to PostgreSQL
import { Pool } from "pg";
import path from "path";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Initialize PostgreSQL database
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.warn("DATABASE_URL not set. Set it to connect to Postgres.");
}
const pool = new Pool({ connectionString: databaseUrl });

const initSql = `
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY,
  flag BOOLEAN NOT NULL DEFAULT false
);
`;

async function initDb() {
  try {
    await pool.query(initSql);
    const res = await pool.query("SELECT id FROM settings WHERE id = 1");
    if (res.rowCount === 0) {
      await pool.query("INSERT INTO settings (id, flag) VALUES (1, false)");
    }
  } catch (err) {
    console.error("DB init error:", err);
  }
}
initDb();

// POST API to set boolean
// Expects JSON body: { value: boolean }
app.post("/api/flag", (req: Request, res: Response) => {
  const { value } = req.body as { value?: boolean };
  if (typeof value !== "boolean") {
    return res.status(400).json({ error: "value must be a boolean" });
  }
  (async () => {
    try {
      await pool.query("UPDATE settings SET flag = $1 WHERE id = 1", [value]);
      return res.json({ success: true });
    } catch (err) {
      console.error("DB update error:", err);
      return res.status(500).json({ error: "database error" });
    }
  })();
});

// GET API to check boolean
// If true -> "khales laabed" else ""
app.get("/api/flag", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT flag FROM settings WHERE id = 1");
    const flag = result.rows[0]?.flag === true;
    return res.send(flag ? "khales laabed" : "");
  } catch (err) {
    console.error("DB query error:", err);
    return res.status(500).json({ error: "database error" });
  }
});

app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
