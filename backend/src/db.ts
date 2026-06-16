import initSqlJs, { SqlJsStatic, Database as SqlJsDb } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'deuda.db');

let db: SqlJsDb;

async function initDb(): Promise<void> {
  if (db) return;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');
  db.run(`CREATE TABLE IF NOT EXISTS areas (id INTEGER PRIMARY KEY AUTOINCREMENT, number TEXT NOT NULL, title TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, objective TEXT NOT NULL DEFAULT '', priority TEXT NOT NULL DEFAULT 'Media', status TEXT NOT NULL DEFAULT 'todo', ext_deps TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`);
  db.run(`CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY AUTOINCREMENT, area_id INTEGER NOT NULL REFERENCES areas(id) ON DELETE CASCADE, name TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'todo', priority TEXT NOT NULL DEFAULT 'Media', date TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', dependencies TEXT NOT NULL DEFAULT '', jira_key TEXT NOT NULL DEFAULT '', jira_url TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`);
  db.run(`CREATE TABLE IF NOT EXISTS decisions (id INTEGER PRIMARY KEY AUTOINCREMENT, area_id INTEGER NOT NULL REFERENCES areas(id) ON DELETE CASCADE, text TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`);
  db.run(`CREATE TABLE IF NOT EXISTS history_entries (id INTEGER PRIMARY KEY AUTOINCREMENT, area_id INTEGER NOT NULL REFERENCES areas(id) ON DELETE CASCADE, date TEXT NOT NULL DEFAULT (date('now')), change TEXT NOT NULL, author TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')))`);

  if (!fs.existsSync(DB_PATH)) persist();
}

function persist() {
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

// ── Public API ───────────────────────────────────────

export interface QueryResult { lastInsertRowid: number; changes: number; }

export function queryAll<T = any>(sql: string, params?: any[]): T[] {
  const stmt = db.prepare(sql);
  if (params) stmt.bind(params);
  const results: T[] = [];
  while (stmt.step()) results.push(stmt.getAsObject() as T);
  stmt.free();
  return results;
}

export function queryOne<T = any>(sql: string, params?: any[]): T | undefined {
  const r = queryAll<T>(sql, params);
  return r.length ? r[0] : undefined;
}

export function run(sql: string, params?: any[]): QueryResult {
  // sql.js's run() returns the Database object, not result set.
  // Capture last_insert_rowid BEFORE persist() since export resets it.
  db.run(sql, params);
  const stmt = db.prepare('SELECT last_insert_rowid() as id, changes() as ch');
  stmt.step();
  const result = stmt.getAsObject() as any;
  stmt.free();
  persist();
  return { lastInsertRowid: result.id || 0, changes: result.ch || 1 };
}

// Auto-init via top-level await
await initDb();

export default { queryAll, queryOne, run };
