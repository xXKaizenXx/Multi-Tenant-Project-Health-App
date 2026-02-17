import { getSession } from "@/lib/auth/session";
import { getOrganizationsForUser } from "@/lib/auth/tenant";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function ChooseOrgPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const orgs = await getOrganizationsForUser(session.userId);
  if (orgs.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md space-y-4 text-center">
          <p className="text-slate-600 dark:text-slate-400">
            No organizations found for this account.
          </p>
          <p className="text-sm text-slate-500">
            From the project root run <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700">npm run db:seed</code>, then sign in with{" "}
            <strong>admin@example.com</strong> or <strong>editor@example.com</strong>.
          </p>
          <form action="/api/logout" method="post">
            <button
              type="submit"
              className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
            >
              Sign out and try again
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-semibold text-center">
          Choose organization
        </h1>
        <p className="text-sm text-slate-500 text-center">
          Signed in as {session.email}
        </p>
        <ul className="space-y-2">
          {orgs.map((org) => (
            <li key={org.slug}>
              <Link
                href={`/t/${org.slug}/dashboard`}
                className="block p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                <span className="font-medium">{org.name}</span>
                <span className="ml-2 text-sm text-slate-500">({org.role})</span>
              </Link>
            </li>
          ))}
        </ul>
        <form action="/api/logout" method="post" className="text-center">
          <button
            type="submit"
            className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}
