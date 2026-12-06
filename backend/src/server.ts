import express, { Request, Response } from "express";
import cors from "cors";
import path from "path";
import { MOODS, isValidMood, pickAffirmation, CONTENT } from "./content";
import { insertEntry, listEntries, clearEntries, deleteEntry } from "./db";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

// Make the sign-in page the first page visitors see.
app.get("/", (_req: Request, res: Response) => {
  res.sendFile(
    path.join(__dirname, "..", "..", "src", "main", "resources", "static", "index.html")
  );
});

// Serve the frontend as static files so the whole app runs from one server.
app.use(express.static(path.join(__dirname, "..", "..", "src", "main", "resources", "static")));

// GET /api/moods -> list of moods the frontend can render as buttons
app.get("/api/moods", (_req: Request, res: Response) => {
  res.json(MOODS);
});

// POST /api/entries -> log a new mood entry, get back an affirmation + exercise
app.post("/api/entries", (req: Request, res: Response) => {
  const { mood, note } = req.body as { mood?: string; note?: string };

  if (!mood || !isValidMood(mood)) {
    return res.status(400).json({ error: "Invalid or missing 'mood'." });
  }

  const trimmedNote = typeof note === "string" ? note.trim().slice(0, 500) : null;
  const entry = insertEntry(mood, trimmedNote || null);

  res.status(201).json({
    entry,
    affirmation: pickAffirmation(mood),
    exercise: CONTENT[mood].exercise,
  });
});

// GET /api/entries -> most recent entries (for the history list)
app.get("/api/entries", (req: Request, res: Response) => {
  const limit = req.query.limit ? Number(req.query.limit) : 20;
  res.json(listEntries(limit));
});

app.delete("/api/entries/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid id." });
  }
  const removed = deleteEntry(id);
  if (!removed) {
    return res.status(404).json({ error: "Entry not found." });
  }
  res.status(204).send();
});

// DELETE /api/entries -> clear all entries
app.delete("/api/entries", (_req: Request, res: Response) => {
  clearEntries();
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Mood Journal server running at http://localhost:${PORT}`);
});
