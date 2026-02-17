import { describe, it, expect } from "vitest";
import {
  ROLES,
  PERMISSIONS,
  getPermissionsForRole,
  can,
  type Role,
  type Permission,
} from "./schema";

describe("RBAC schema", () => {
  describe("getPermissionsForRole", () => {
    it("admin has all permissions", () => {
      const perms = getPermissionsForRole("admin");
      expect(perms).toHaveLength(PERMISSIONS.length);
      PERMISSIONS.forEach((p) => expect(perms).toContain(p));
    });

    it("editor has create read update for projects, read for members and settings", () => {
      const perms = getPermissionsForRole("editor");
      expect(perms).toContain("projects:create");
      expect(perms).toContain("projects:read");
      expect(perms).toContain("projects:update");
      expect(perms).not.toContain("projects:delete");
      expect(perms).toContain("members:read");
      expect(perms).not.toContain("members:invite");
      expect(perms).toContain("settings:read");
      expect(perms).not.toContain("settings:update");
    });

    it("viewer has only read permissions", () => {
      const perms = getPermissionsForRole("viewer");
      expect(perms).toContain("projects:read");
      expect(perms).toContain("members:read");
      expect(perms).toContain("settings:read");
      expect(perms).not.toContain("projects:create");
      expect(perms).not.toContain("projects:update");
      expect(perms).not.toContain("projects:delete");
      expect(perms).not.toContain("settings:update");
    });

    it("returns empty array for unknown role", () => {
      expect(getPermissionsForRole("unknown" as Role)).toEqual([]);
    });
  });

  describe("can", () => {
    it("admin can do everything", () => {
      PERMISSIONS.forEach((permission) => {
        expect(can("admin", permission)).toBe(true);
      });
    });

    it("editor can create and update but not delete projects", () => {
      expect(can("editor", "projects:create")).toBe(true);
      expect(can("editor", "projects:update")).toBe(true);
      expect(can("editor", "projects:delete")).toBe(false);
    });

    it("viewer can read but not create update delete projects", () => {
      expect(can("viewer", "projects:read")).toBe(true);
      expect(can("viewer", "projects:create")).toBe(false);
      expect(can("viewer", "projects:update")).toBe(false);
      expect(can("viewer", "projects:delete")).toBe(false);
    });

    it("viewer cannot update settings", () => {
      expect(can("viewer", "settings:read")).toBe(true);
      expect(can("viewer", "settings:update")).toBe(false);
    });

    it("returns false for unknown role and any permission", () => {
      expect(can("unknown" as Role, "projects:read")).toBe(false);
    });
  });
});
