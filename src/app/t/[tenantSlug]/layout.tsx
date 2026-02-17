import { getSession } from "@/lib/auth/session";
import { getTenantContext } from "@/lib/auth/tenant";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const session = await getSession();
  if (!session) redirect(`/login?returnTo=/t/${tenantSlug}/dashboard`);

  const ctx = await getTenantContext(tenantSlug, session.userId);
  if (!ctx) redirect("/choose-org");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link
              href={`/t/${tenantSlug}/dashboard`}
              className="font-semibold text-slate-900 dark:text-white"
            >
              {ctx.organizationName}
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link
                href={`/t/${tenantSlug}/dashboard`}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Dashboard
              </Link>
              <Link
                href={`/t/${tenantSlug}/members`}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Members
              </Link>
              <Link
                href={`/t/${tenantSlug}/settings`}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Settings
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">
              {session.email} · <span className="capitalize">{ctx.role}</span>
            </span>
            <Link
              href="/choose-org"
              className="text-sm text-slate-600 dark:text-slate-400 hover:underline"
            >
              Switch org
            </Link>
            <form action="/api/logout" method="post">
              <button
                type="submit"
                className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
