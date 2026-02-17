import { db } from "@/lib/db";
import {
  organizations,
  memberships,
  users,
  type Role,
} from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export type TenantContext = {
  organizationId: string;
  organizationSlug: string;
  organizationName: string;
  userId: string;
  role: Role;
};

/**
 * Resolve tenant from slug (subdomain or path segment).
 * Returns null if org not found.
 */
export async function getTenantBySlug(slug: string): Promise<{
  id: string;
  slug: string;
  name: string;
} | null> {
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.slug, slug))
    .limit(1);
  return org ?? null;
}

/**
 * Get current user's membership (and thus role) in the given organization.
 */
export async function getMembership(
  organizationId: string,
  userId: string
): Promise<{ role: Role } | null> {
  const [m] = await db
    .select({ role: memberships.role })
    .from(memberships)
    .where(
      and(
        eq(memberships.organizationId, organizationId),
        eq(memberships.userId, userId)
      )
    )
    .limit(1);
  return m ? { role: m.role as Role } : null;
}

/**
 * Build full tenant context for the current user in the given org.
 * Use in Server Components / Server Actions after auth.
 */
export async function getTenantContext(
  organizationSlug: string,
  userId: string
): Promise<TenantContext | null> {
  const org = await getTenantBySlug(organizationSlug);
  if (!org) return null;
  const membership = await getMembership(org.id, userId);
  if (!membership) return null;
  return {
    organizationId: org.id,
    organizationSlug: org.slug,
    organizationName: org.name,
    userId,
    role: membership.role,
  };
}

/**
 * List organizations the user is a member of (for org switcher / landing).
 */
export async function getOrganizationsForUser(userId: string): Promise<
  Array<{
    slug: string;
    name: string;
    role: Role;
  }>
> {
  const rows = await db
    .select({
      slug: organizations.slug,
      name: organizations.name,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
    .where(eq(memberships.userId, userId));
  return rows.map((r) => ({ ...r, role: r.role as Role }));
}

/**
 * List members in an organization (for Members page). Requires members:read in caller.
 */
export async function getMembersInOrganization(organizationId: string): Promise<
  Array<{ email: string; name: string | null; role: Role }>
> {
  const rows = await db
    .select({
      email: users.email,
      name: users.name,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(users, eq(memberships.userId, users.id))
    .where(eq(memberships.organizationId, organizationId));
  return rows.map((r) => ({ ...r, role: r.role as Role }));
}
