import { describe, it, expect } from "vitest";
import {
  getTenantFromPathname,
  getTenantFromHost,
  resolveTenantSlug,
  isPublicPath,
} from "./middleware-helpers";

describe("middleware-helpers", () => {
  describe("getTenantFromPathname", () => {
    it("extracts slug from /t/[slug]/...", () => {
      expect(getTenantFromPathname("/t/acme/dashboard")).toBe("acme");
      expect(getTenantFromPathname("/t/globex/settings")).toBe("globex");
      expect(getTenantFromPathname("/t/company-a/")).toBe("company-a");
    });

    it("is case-insensitive", () => {
      expect(getTenantFromPathname("/t/Acme/dashboard")).toBe("Acme");
    });

    it("returns null for non-tenant paths", () => {
      expect(getTenantFromPathname("/")).toBe(null);
      expect(getTenantFromPathname("/login")).toBe(null);
      expect(getTenantFromPathname("/choose-org")).toBe(null);
      expect(getTenantFromPathname("/api/logout")).toBe(null);
      expect(getTenantFromPathname("/t/")).toBe(null);
    });
  });

  describe("getTenantFromHost", () => {
    it("extracts subdomain from host", () => {
      expect(getTenantFromHost("acme.localhost")).toBe("acme");
      expect(getTenantFromHost("company-b.myapp.com")).toBe("company-b");
    });

    it("ignores www and app subdomains", () => {
      expect(getTenantFromHost("www.myapp.com")).toBe(null);
      expect(getTenantFromHost("app.myapp.com")).toBe(null);
    });

    it("returns null for single-part host", () => {
      expect(getTenantFromHost("localhost")).toBe(null);
    });
  });

  describe("resolveTenantSlug", () => {
    it("prefers path over host", () => {
      expect(resolveTenantSlug("/t/acme/dashboard", "other.localhost")).toBe("acme");
    });

    it("falls back to host when path has no tenant", () => {
      expect(resolveTenantSlug("/some/other", "acme.localhost")).toBe("acme");
    });

    it("returns null when neither path nor host have tenant", () => {
      expect(resolveTenantSlug("/login", "localhost")).toBe(null);
    });
  });

  describe("isPublicPath", () => {
    it("returns true for public routes", () => {
      expect(isPublicPath("/")).toBe(true);
      expect(isPublicPath("/login")).toBe(true);
      expect(isPublicPath("/choose-org")).toBe(true);
      expect(isPublicPath("/api/login")).toBe(true);
      expect(isPublicPath("/api/login/callback")).toBe(true);
    });

    it("returns false for tenant and other app routes", () => {
      expect(isPublicPath("/t/acme/dashboard")).toBe(false);
      expect(isPublicPath("/t/globex/settings")).toBe(false);
      expect(isPublicPath("/api/logout")).toBe(false);
    });
  });
});
