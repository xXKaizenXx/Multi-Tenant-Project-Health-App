import type { Role } from "@/lib/db/schema";
import { can as schemaCan, type Permission } from "@/lib/db/schema";

/**
 * Server-side permission check. Use in Server Actions and Server Components
 * after resolving tenant context (role).
 */
export function requirePermission(role: Role, permission: Permission): boolean {
  return schemaCan(role, permission);
}

/**
 * Throws if the role doesn't have the permission. Use in Server Actions.
 */
export function assertPermission(role: Role, permission: Permission): void {
  if (!schemaCan(role, permission)) {
    throw new Error(`Forbidden: missing permission ${permission}`);
  }
}
