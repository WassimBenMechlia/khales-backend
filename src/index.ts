import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { Database } from "sqlite3";
import path from "path";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Initialize SQLite database
const dbPathEnv = process.env.DB_PATH;
const dbFile = dbPathEnv
  ? path.isAbsolute(dbPathEnv)
    ? dbPathEnv
    : path.join(process.cwd(), dbPathEnv)
  : path.join(process.cwd(), "data.db");
const db = new Database(dbFile);

// Ensure table exists
const initSql = `CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  flag INTEGER NOT NULL DEFAULT 0
);`;

db.serialize(() => {
  db.run(initSql);
  db.get("SELECT id FROM settings WHERE id = 1", (err, row) => {
    if (err) {
      console.error("DB init error:", err);
      return;
    }
    if (!row) {
      db.run("INSERT INTO settings (id, flag) VALUES (1, 0)");
    }
  });
});

// POST API to set boolean
// Expects JSON body: { value: boolean }
app.post("/api/flag", (req: Request, res: Response) => {
  const { value } = req.body as { value?: boolean };
  if (typeof value !== "boolean") {
    return res.status(400).json({ error: "value must be a boolean" });
  }
  const intVal = value ? 1 : 0;
  db.run("UPDATE settings SET flag = ? WHERE id = 1", [intVal], function (err) {
    if (err) {
      console.error("DB update error:", err);
      return res.status(500).json({ error: "database error" });
    }
    return res.json({ success: true });
  });
});

// GET API to check boolean
// If true -> "khales laabed" else ""
app.get("/api/flag", (_req: Request, res: Response) => {
  db.get("SELECT flag FROM settings WHERE id = 1", (err, row: any) => {
    if (err) {
      console.error("DB query error:", err);
      return res.status(500).json({ error: "database error" });
    }
    const flag = row?.flag === 1;
    return res.send(flag ? "khales laabed" : "");
  });
});

app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
