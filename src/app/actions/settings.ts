"use server";

import { getTenantContext } from "@/lib/auth/tenant";
import { assertPermission } from "@/lib/rbac";
import { db } from "@/lib/db";
import { organizations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function updateOrganizationName(tenantSlug: string, name: string) {
  const ctx = await getTenantContext(tenantSlug, await getUserId());
  if (!ctx) return { error: "Unauthorized or org not found" };
  assertPermission(ctx.role, "settings:update");

  const trimmed = name.trim();
  if (!trimmed) return { error: "Name is required" };

  await db
    .update(organizations)
    .set({ name: trimmed })
    .where(eq(organizations.id, ctx.organizationId));
  revalidatePath(`/t/${tenantSlug}`);
  revalidatePath(`/t/${tenantSlug}/settings`);
  return { success: true };
}

async function getUserId(): Promise<string> {
  const { getSession } = await import("@/lib/auth/session");
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}
