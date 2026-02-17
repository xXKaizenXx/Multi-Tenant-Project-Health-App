"use client";

import { useState } from "react";
import { DeleteProjectButton } from "./delete-project-button";
import { EditProjectForm } from "./edit-project-form";
import { HealthBadge } from "./health-badge";
import { UpdateHealthForm } from "./update-health-form";
import type { Project, ProjectHealth } from "@/lib/db/schema";

type Props = {
  tenantSlug: string;
  project: Project;
  canUpdate: boolean;
  canDelete: boolean;
};

export function ProjectRow({ tenantSlug, project, canUpdate, canDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [updatingHealth, setUpdatingHealth] = useState(false);

  const health: ProjectHealth =
    project.health && ["green", "yellow", "red"].includes(project.health)
      ? project.health
      : null;
  const healthNote = project.healthNote ?? null;

  return (
    <li className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50">
      {editing ? (
        <EditProjectForm
          tenantSlug={tenantSlug}
          projectId={project.id}
          initialName={project.name}
          initialDescription={project.description}
          onDone={() => setEditing(false)}
        />
      ) : (
        <>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <span className="font-medium">{project.name}</span>
              {project.description && (
                <p className="text-sm text-slate-500 mt-0.5">{project.description}</p>
              )}
              <div className="mt-2">
                <HealthBadge health={health} note={healthNote} />
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canUpdate && (
                <>
                  <button
                    type="button"
                    onClick={() => setUpdatingHealth((v) => !v)}
                    className="text-sm text-slate-600 dark:text-slate-400 hover:underline"
                  >
                    {updatingHealth ? "Cancel" : "Update health"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="text-sm text-slate-600 dark:text-slate-400 hover:underline"
                  >
                    Edit
                  </button>
                </>
              )}
              {canDelete && (
                <DeleteProjectButton tenantSlug={tenantSlug} projectId={project.id} />
              )}
            </div>
          </div>
          {canUpdate && updatingHealth && (
            <UpdateHealthForm
              tenantSlug={tenantSlug}
              projectId={project.id}
              currentHealth={health}
              currentNote={healthNote}
              onDone={() => setUpdatingHealth(false)}
            />
          )}
        </>
      )}
    </li>
  );
}
