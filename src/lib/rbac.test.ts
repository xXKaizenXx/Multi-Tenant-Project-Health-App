import { describe, it, expect } from "vitest";
import { requirePermission, assertPermission } from "./rbac";

describe("rbac", () => {
  describe("requirePermission", () => {
    it("returns true when role has permission", () => {
      expect(requirePermission("admin", "projects:delete")).toBe(true);
      expect(requirePermission("editor", "projects:update")).toBe(true);
      expect(requirePermission("viewer", "projects:read")).toBe(true);
    });

    it("returns false when role lacks permission", () => {
      expect(requirePermission("viewer", "projects:delete")).toBe(false);
      expect(requirePermission("editor", "projects:delete")).toBe(false);
      expect(requirePermission("viewer", "settings:update")).toBe(false);
    });
  });

  describe("assertPermission", () => {
    it("does not throw when role has permission", () => {
      expect(() => assertPermission("admin", "projects:delete")).not.toThrow();
      expect(() => assertPermission("editor", "projects:create")).not.toThrow();
    });

    it("throws Forbidden with permission name when role lacks permission", () => {
      expect(() => assertPermission("viewer", "projects:delete")).toThrow(
        /Forbidden: missing permission projects:delete/
      );
      expect(() => assertPermission("editor", "settings:update")).toThrow(
        /Forbidden: missing permission settings:update/
      );
    });
  });
});
