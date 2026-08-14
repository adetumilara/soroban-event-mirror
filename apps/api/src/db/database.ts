import fs from "node:fs";
import path from "node:path";
import initSqlJs, { type Database } from "sql.js";

const defaultDbPath = path.resolve(process.cwd(), "data", "soroban-event-mirror.db");

export interface AppDatabase {
  db: Database;
  persist: () => void;
}

export async function openDatabase(filename = process.env.DATABASE_PATH ?? defaultDbPath): Promise<AppDatabase> {
  const SQL = await initSqlJs();
  const inMemory = filename === ":memory:";
  const resolved = inMemory ? filename : path.resolve(filename);

  if (!inMemory) {
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
  }

  const db = !inMemory && fs.existsSync(resolved)
    ? new SQL.Database(fs.readFileSync(resolved))
    : new SQL.Database();

  return {
    db,
    persist() {
      if (inMemory) return;
      fs.writeFileSync(resolved, Buffer.from(db.export()));
    }
  };
}
