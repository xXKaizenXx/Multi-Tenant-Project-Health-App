import { getSession } from "@/lib/auth/session";
import { getTenantContext } from "@/lib/auth/tenant";
import { requirePermission } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const session = await getSession();
  if (!session) redirect(`/login?returnTo=/t/${tenantSlug}/settings`);

  const ctx = await getTenantContext(tenantSlug, session.userId);
  if (!ctx) redirect("/choose-org");

  const canRead = requirePermission(ctx.role, "settings:read");
  if (!canRead) {
    return (
      <div className="max-w-lg">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="mt-2 text-slate-500">You don’t have permission to view settings.</p>
      </div>
    );
  }

  const canUpdate = requirePermission(ctx.role, "settings:update");

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
      <section className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50">
        <h2 className="text-lg font-medium mb-2">Organization</h2>
        <p className="text-sm text-slate-500 mb-2">
          Organization name is visible to all members. Only admins can change it.
        </p>
        <SettingsForm
          tenantSlug={tenantSlug}
          currentName={ctx.organizationName}
          canUpdate={canUpdate}
        />
      </section>
    </div>
  );
}
