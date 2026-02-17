"use client";

import { useActionState } from "react";
import { updateOrganizationName } from "@/app/actions/settings";

type Props = {
  tenantSlug: string;
  currentName: string;
  canUpdate: boolean;
};

export function SettingsForm({ tenantSlug, currentName, canUpdate }: Props) {
  const [state, formAction] = useActionState(
    async (_: unknown, formData: FormData) => {
      const name = (formData.get("name") as string)?.trim();
      if (!name) return "Name is required";
      const result = await updateOrganizationName(tenantSlug, name);
      if (result.error) return result.error;
      return null;
    },
    null as string | null
  );

  if (!canUpdate) {
    return <p className="text-slate-700 dark:text-slate-300 font-medium">{currentName}</p>;
  }

  return (
    <form action={formAction} className="space-y-2">
      <input
        type="text"
        name="name"
        defaultValue={currentName}
        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800"
        required
      />
      <button
        type="submit"
        className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
      >
        Save name
      </button>
      {state && <p className="text-sm text-red-600 dark:text-red-400">{state}</p>}
    </form>
  );
}
