"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "@/app/actions/auth";

export function LoginForm() {
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") ?? "/choose-org";

  const [state, formAction] = useActionState(
    async (_: unknown, formData: FormData) => {
      const result = await login(formData);
      if (result.error) return result.error;
      const to = (formData.get("returnTo") as string) || "/choose-org";
      window.location.href = to;
      return null;
    },
    null as string | null
  );

  return (
    <div className="w-full max-w-sm space-y-6">
      <h1 className="text-2xl font-semibold text-center">Sign in</h1>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="returnTo" value={returnTo} />
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="admin@example.com"
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            required
          />
        </div>
        {state && (
          <p className="text-sm text-red-600 dark:text-red-400">{state}</p>
        )}
        <button
          type="submit"
          className="w-full py-2 rounded-lg bg-slate-900 text-white font-medium hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          Continue
        </button>
      </form>
      <p className="text-xs text-slate-500 text-center">
        Demo: admin@example.com or editor@example.com (run npm run db:seed)
      </p>
    </div>
  );
}
