import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { getTenantContext } from "@/lib/auth/tenant";
import { requirePermission } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { TenantProjects } from "./tenant-projects";
import { CreateProjectForm } from "./create-project-form";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const session = await getSession();
  if (!session) redirect(`/login?returnTo=/t/${tenantSlug}/dashboard`);

  const ctx = await getTenantContext(tenantSlug, session.userId);
  if (!ctx) redirect("/choose-org");

  const canCreate = requirePermission(ctx.role, "projects:create");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Projects for {ctx.organizationName}. Set green / yellow / red so your org sees status at a glance.
        </p>
      </div>

      {/* Static shell; dynamic tenant data streamed via Suspense */}
      {canCreate && (
        <section>
          <h2 className="text-lg font-medium mb-2">New project</h2>
          <CreateProjectForm tenantSlug={tenantSlug} />
        </section>
      )}

      <section>
        <h2 className="text-lg font-medium mb-2">Projects</h2>
        <Suspense fallback={<ProjectsSkeleton />}>
          <TenantProjects tenantSlug={tenantSlug} />
        </Suspense>
      </section>
    </div>
  );
}

function ProjectsSkeleton() {
  return (
    <ul className="space-y-2">
      {[1, 2, 3].map((i) => (
        <li
          key={i}
          className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse"
        />
      ))}
    </ul>
  );
}
