import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// RBAC: role names
export const ROLES = ["admin", "editor", "viewer"] as const;
export type Role = (typeof ROLES)[number];

// Permissions (resource:action)
export const PERMISSIONS = [
  "projects:create",
  "projects:read",
  "projects:update",
  "projects:delete",
  "members:invite",
  "members:remove",
  "members:read",
  "settings:read",
  "settings:update",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

// Role -> permissions mapping (fine-grained)
const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [...PERMISSIONS],
  editor: [
    "projects:create",
    "projects:read",
    "projects:update",
    "members:read",
    "settings:read",
  ],
  viewer: ["projects:read", "members:read", "settings:read"],
};

export function getPermissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function can(role: Role, permission: Permission): boolean {
  return getPermissionsForRole(role).includes(permission);
}

// --- Tables ---

export const organizations = sqliteTable("organizations", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const memberships = sqliteTable("memberships", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // one of ROLES
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// Project health: simple status for check-ins (green / yellow / red)
export const PROJECT_HEALTH = ["green", "yellow", "red"] as const;
export type ProjectHealth = (typeof PROJECT_HEALTH)[number] | null;

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  health: text("health"), // one of PROJECT_HEALTH or null
  healthNote: text("health_note"),
  healthUpdatedAt: integer("health_updated_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export type Organization = typeof organizations.$inferSelect;
export type User = typeof users.$inferSelect;
export type Membership = typeof memberships.$inferSelect;
export type Project = typeof projects.$inferSelect;
