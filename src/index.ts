import express, { Request, Response } from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Initialize MongoDB connection via Atlas
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.warn(
    "DATABASE_URL not set. Set it to your MongoDB Atlas connection string."
  );
}

mongoose.connect(databaseUrl || "").catch((err) => {
  console.error("MongoDB connection error:", err);
});

// Define Settings schema
const settingsSchema = new mongoose.Schema({
  _id: { type: String, default: "settings" },
  flag: { type: Boolean, default: false },
});

const Settings = mongoose.model("Settings", settingsSchema);

// Initialize DB with default settings
async function initDb() {
  try {
    const existing = await Settings.findById("settings");
    if (!existing) {
      await Settings.create({ _id: "settings", flag: false });
    }
  } catch (err) {
    console.error("DB init error:", err);
  }
}
initDb();

// POST API to set boolean
// Expects JSON body: { value: boolean }
app.post("/api/flag", async (req: Request, res: Response) => {
  const { value } = req.body as { value?: boolean };
  if (typeof value !== "boolean") {
    return res.status(400).json({ error: "value must be a boolean" });
  }
  try {
    await Settings.findByIdAndUpdate(
      "settings",
      { flag: value },
      { upsert: true }
    );
    return res.json({ success: true });
  } catch (err) {
    console.error("DB update error:", err);
    return res.status(500).json({ error: "database error" });
  }
});

// GET API to check boolean
// If true -> "khales laabed" else ""
app.get("/api/flag", async (_req: Request, res: Response) => {
  try {
    const doc = await Settings.findById("settings");
    const flag = doc?.flag === true;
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
