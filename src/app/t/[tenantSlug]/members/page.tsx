import { getSession } from "@/lib/auth/session";
import { getTenantContext, getMembersInOrganization } from "@/lib/auth/tenant";
import { requirePermission } from "@/lib/rbac";
import { redirect } from "next/navigation";

export default async function MembersPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const session = await getSession();
  if (!session) redirect(`/login?returnTo=/t/${tenantSlug}/members`);

  const ctx = await getTenantContext(tenantSlug, session.userId);
  if (!ctx) redirect("/choose-org");

  const canRead = requirePermission(ctx.role, "members:read");
  if (!canRead) {
    return (
      <div className="max-w-lg">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Members</h1>
        <p className="mt-2 text-slate-500">You don’t have permission to view members.</p>
      </div>
    );
  }

  const members = await getMembersInOrganization(ctx.organizationId);

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Members</h1>
      <p className="text-slate-600 dark:text-slate-400">
        Everyone in this organization. Only admins can invite or remove members (UI for that can be added).
      </p>
      <ul className="space-y-2">
        {members.map((m) => (
          <li
            key={m.email}
            className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50"
          >
            <div>
              <span className="font-medium">{m.name ?? m.email}</span>
              <p className="text-sm text-slate-500">{m.email}</p>
            </div>
            <span className="text-sm capitalize px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
              {m.role}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
