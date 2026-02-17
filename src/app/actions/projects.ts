"use server";

import { getTenantContext } from "@/lib/auth/tenant";
import { assertPermission } from "@/lib/rbac";
import { db } from "@/lib/db";
import { projects, type ProjectHealth } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";

type CreateProjectInput = { name: string; description?: string };

export async function createProject(tenantSlug: string, input: CreateProjectInput) {
  const ctx = await getTenantContext(tenantSlug, await getUserId());
  if (!ctx) return { error: "Unauthorized or org not found" };
  assertPermission(ctx.role, "projects:create");

  const id = nanoid();
  await db.insert(projects).values({
    id,
    organizationId: ctx.organizationId,
    name: input.name.trim(),
    description: input.description?.trim() ?? null,
    createdAt: new Date(),
  });
  revalidatePath(`/t/${tenantSlug}`);
  revalidatePath(`/t/${tenantSlug}/dashboard`);
  return { success: true, id };
}

export async function deleteProject(tenantSlug: string, projectId: string) {
  const ctx = await getTenantContext(tenantSlug, await getUserId());
  if (!ctx) return { error: "Unauthorized or org not found" };
  assertPermission(ctx.role, "projects:delete");

  await db.delete(projects).where(
    and(eq(projects.id, projectId), eq(projects.organizationId, ctx.organizationId))
  );
  revalidatePath(`/t/${tenantSlug}`);
  revalidatePath(`/t/${tenantSlug}/dashboard`);
  return { success: true };
}

type UpdateProjectInput = { name: string; description?: string };

export async function updateProject(
  tenantSlug: string,
  projectId: string,
  input: UpdateProjectInput
) {
  const ctx = await getTenantContext(tenantSlug, await getUserId());
  if (!ctx) return { error: "Unauthorized or org not found" };
  assertPermission(ctx.role, "projects:update");

  await db
    .update(projects)
    .set({
      name: input.name.trim(),
      description: input.description?.trim() ?? null,
    })
    .where(
      and(eq(projects.id, projectId), eq(projects.organizationId, ctx.organizationId))
    );
  revalidatePath(`/t/${tenantSlug}`);
  revalidatePath(`/t/${tenantSlug}/dashboard`);
  return { success: true };
}

export async function updateProjectHealth(
  tenantSlug: string,
  projectId: string,
  input: { health: ProjectHealth; note?: string }
) {
  const ctx = await getTenantContext(tenantSlug, await getUserId());
  if (!ctx) return { error: "Unauthorized or org not found" };
  assertPermission(ctx.role, "projects:update");

  const health = input.health && ["green", "yellow", "red"].includes(input.health) ? input.health : null;
  await db
    .update(projects)
    .set({
      health,
      healthNote: input.note?.trim() ?? null,
      healthUpdatedAt: new Date(),
    })
    .where(
      and(eq(projects.id, projectId), eq(projects.organizationId, ctx.organizationId))
    );
  revalidatePath(`/t/${tenantSlug}`);
  revalidatePath(`/t/${tenantSlug}/dashboard`);
  return { success: true };
}

async function getUserId(): Promise<string> {
  const { getSession } = await import("@/lib/auth/session");
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}
