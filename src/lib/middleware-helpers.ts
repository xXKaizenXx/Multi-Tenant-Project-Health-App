/**
 * Pure routing helpers used by middleware. Exported for unit testing.
 */

/**
 * Extract tenant slug from pathname (e.g. /t/acme/dashboard → acme) or from host (subdomain).
 */
export function getTenantFromPathname(pathname: string): string | null {
  const pathMatch = pathname.match(/^\/t\/([a-z0-9-]+)(?:\/|$)/i);
  if (pathMatch) return pathMatch[1];
  return null;
}

export function getTenantFromHost(host: string): string | null {
  const parts = host.split(".");
  if (parts.length >= 2) {
    const sub = parts[0].toLowerCase();
    if (sub !== "www" && sub !== "app" && sub.length > 0) return sub;
  }
  return null;
}

/** Resolve tenant from pathname first, then host (subdomain). */
export function resolveTenantSlug(pathname: string, host: string): string | null {
  return getTenantFromPathname(pathname) ?? getTenantFromHost(host);
}

const PUBLIC_PATHS = ["/", "/login", "/choose-org", "/api/login"];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}
