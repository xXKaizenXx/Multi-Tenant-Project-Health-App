"use client";

import { deleteProject } from "@/app/actions/projects";
import { useTransition } from "react";

type Props = { tenantSlug: string; projectId: string };

export function DeleteProjectButton({ tenantSlug, projectId }: Props) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await deleteProject(tenantSlug, projectId);
        })
      }
      className="text-sm text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
    >
      {isPending ? "…" : "Delete"}
    </button>
  );
}
