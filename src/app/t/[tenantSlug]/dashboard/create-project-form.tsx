"use client";

import { useActionState } from "react";
import { createProject } from "@/app/actions/projects";

type Props = { tenantSlug: string };

export function CreateProjectForm({ tenantSlug }: Props) {
  const [state, formAction] = useActionState(
    async (_: unknown, formData: FormData) => {
      const name = (formData.get("name") as string)?.trim();
      if (!name) return "Name required";
      const result = await createProject(tenantSlug, {
        name,
        description: (formData.get("description") as string)?.trim() || undefined,
      });
      if (result.error) return result.error;
      return null;
    },
    null as string | null
  );

  return (
    <form action={formAction} className="flex flex-wrap gap-2 items-end">
      <input
        name="name"
        placeholder="Project name"
        className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-w-[180px]"
        required
      />
      <input
        name="description"
        placeholder="Description (optional)"
        className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-w-[200px]"
      />
      <button
        type="submit"
        className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
      >
        Create
      </button>
      {state && (
        <p className="w-full text-sm text-red-600 dark:text-red-400">{state}</p>
      )}
    </form>
  );
}
