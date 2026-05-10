import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("tasks.db");

export function initDB() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'pending'
    );
  `);
}

export function getTasks() {
  return db.getAllSync("SELECT * FROM tasks ORDER BY id DESC;");
}

export function getTaskById(id: number) {
  return db.getFirstSync("SELECT * FROM tasks WHERE id = ?;", [id]);
}

export function addTask(title: string, description: string, status: string) {
  db.runSync(
    "INSERT INTO tasks (title, description, status) VALUES (?, ?, ?);",
    [title, description, status]
  );
}

export function updateTaskStatus(id: number, status: string) {
  db.runSync("UPDATE tasks SET status = ? WHERE id = ?;", [status, id]);
}

export function deleteTask(id: number) {
  db.runSync("DELETE FROM tasks WHERE id = ?;", [id]);
}