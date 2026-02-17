import Database from "better-sqlite3";
import { readFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const dataDir = join(process.cwd(), "data");
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

const dbPath = join(dataDir, "saas.db");
const sqlite = new Database(dbPath);

const migrationPath = join(process.cwd(), "drizzle", "0000_init.sql");
const sql = readFileSync(migrationPath, "utf-8");
sqlite.exec(sql);
// Add project health columns (safe to run 0001 after existing DBs)
try {
  const migration1 = readFileSync(join(process.cwd(), "drizzle", "0001_add_project_health.sql"), "utf-8");
  sqlite.exec(migration1);
} catch (e) {
  if (!String(e).includes("duplicate column name")) throw e;
}

import { nanoid } from "nanoid";

const now = () => Math.floor(Date.now() / 1000);

const org1Id = nanoid();
const org2Id = nanoid();
const user1Id = nanoid();
const user2Id = nanoid();

const orgs = [
  { id: org1Id, slug: "acme", name: "Acme Corp", created_at: now() },
  { id: org2Id, slug: "globex", name: "Globex Inc", created_at: now() },
];
const us = [
  { id: user1Id, email: "admin@example.com", name: "Admin User", created_at: now() },
  { id: user2Id, email: "editor@example.com", name: "Editor User", created_at: now() },
];
const memberships = [
  { id: nanoid(), organization_id: org1Id, user_id: user1Id, role: "admin", created_at: now() },
  { id: nanoid(), organization_id: org1Id, user_id: user2Id, role: "editor", created_at: now() },
  { id: nanoid(), organization_id: org2Id, user_id: user1Id, role: "viewer", created_at: now() },
];
const projects = [
  { id: nanoid(), organization_id: org1Id, name: "Alpha", description: "First project", created_at: now() },
  { id: nanoid(), organization_id: org1Id, name: "Beta", description: "Second project", created_at: now() },
  { id: nanoid(), organization_id: org2Id, name: "Gamma", description: "Globex project", created_at: now() },
];

const insert = (table: string, rows: Record<string, unknown>[]) => {
  if (rows.length === 0) return;
  const keys = Object.keys(rows[0]);
  const placeholders = keys.map(() => "?").join(", ");
  const stmt = sqlite.prepare(
    `INSERT OR REPLACE INTO ${table} (${keys.join(", ")}) VALUES (${placeholders})`
  );
  for (const row of rows) {
    stmt.run(...keys.map((k) => (row as Record<string, unknown>)[k]));
  }
};

// Clear existing seed data so we can re-run
sqlite.exec("DELETE FROM projects");
sqlite.exec("DELETE FROM memberships");
sqlite.exec("DELETE FROM organizations");
sqlite.exec("DELETE FROM users");

insert("organizations", orgs);
insert("users", us);
insert("memberships", memberships);
insert("projects", projects);

console.log("Seed done. DB at", dbPath);
console.log("Users: admin@example.com (admin in Acme, viewer in Globex), editor@example.com (editor in Acme)");
sqlite.close();
