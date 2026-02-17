import { getSession } from "@/lib/auth/session";
import { getTenantContext } from "@/lib/auth/tenant";
import { requirePermission } from "@/lib/rbac";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { DeleteProjectButton } from "./delete-project-button";
import { ProjectRow } from "./project-row";

type Props = { tenantSlug: string };

export async function TenantProjects({ tenantSlug }: Props) {
  const session = await getSession();
  if (!session) return null;
  const ctx = await getTenantContext(tenantSlug, session.userId);
  if (!ctx) return null;

  const canRead = requirePermission(ctx.role, "projects:read");
  if (!canRead) return <p className="text-slate-500">No access to projects.</p>;

  const list = await db
    .select()
    .from(projects)
    .where(eq(projects.organizationId, ctx.organizationId))
    .orderBy(desc(projects.createdAt));

  const canDelete = requirePermission(ctx.role, "projects:delete");
  const canUpdate = requirePermission(ctx.role, "projects:update");

  if (list.length === 0) {
    return (
      <p className="text-slate-500 py-4">No projects yet. Create one above.</p>
    );
  }

  return (
    <ul className="space-y-2">
      {list.map((p) => (
        <ProjectRow
          key={p.id}
          tenantSlug={tenantSlug}
          project={p}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      ))}
    </ul>
  );
}
