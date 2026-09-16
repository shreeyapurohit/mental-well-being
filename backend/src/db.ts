// Uses Node's BUILT-IN SQLite (node:sqlite), available in Node 22.5+.
// No native compilation, no Python, no Visual Studio build tools needed.
import { DatabaseSync } from "node:sqlite";
import path from "path";

const DB_PATH = path.join(__dirname, "..", "mood.db");

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mood TEXT NOT NULL,
    note TEXT,
    created_at INTEGER NOT NULL
  );
`);

export interface EntryRow {
  id: number;
  mood: string;
  note: string | null;
  created_at: number;
}

export function insertEntry(mood: string, note: string | null): EntryRow {
  const stmt = db.prepare(
    "INSERT INTO entries (mood, note, created_at) VALUES (?, ?, ?)"
  );
  const info = stmt.run(mood, note, Date.now());
  return db
    .prepare("SELECT * FROM entries WHERE id = ?")
    .get(Number(info.lastInsertRowid)) as unknown as EntryRow;
}

export function listEntries(limit = 20): EntryRow[] {
  return db
    .prepare("SELECT * FROM entries ORDER BY created_at DESC LIMIT ?")
    .all(limit) as unknown as EntryRow[];
}

export function deleteEntry(id: number): boolean {
  const info = db.prepare("DELETE FROM entries WHERE id = ?").run(id);
  return Number(info.changes) > 0;
}

export function clearEntries(): void {
  db.prepare("DELETE FROM entries").run();
}
