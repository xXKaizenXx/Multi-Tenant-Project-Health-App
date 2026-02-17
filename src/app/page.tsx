import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Project health at a glance
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300">
          One-line status per project—green, yellow, or red—so leads see how things are going without digging through tickets. One deployment, many organizations.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/login"
            className="px-6 py-3 rounded-lg bg-slate-900 text-white font-medium hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 transition"
          >
            Sign in
          </Link>
          <Link
            href="/t/acme/dashboard"
            className="px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            View demo (Acme)
          </Link>
        </div>
      </div>
    </main>
  );
}
