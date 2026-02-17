"use client";

import { useState } from "react";
import { useTransition } from "react";
import { updateProjectHealth } from "@/app/actions/projects";
import type { ProjectHealth } from "@/lib/db/schema";

const HEALTH_OPTIONS: { value: ProjectHealth; label: string }[] = [
  { value: "green", label: "Green" },
  { value: "yellow", label: "Yellow" },
  { value: "red", label: "Red" },
  { value: null, label: "Clear status" },
];

type Props = {
  tenantSlug: string;
  projectId: string;
  currentHealth: ProjectHealth;
  currentNote: string | null;
  onDone: () => void;
};

export function UpdateHealthForm({
  tenantSlug,
  projectId,
  currentHealth,
  currentNote,
  onDone,
}: Props) {
  const [health, setHealth] = useState<ProjectHealth>(currentHealth);
  const [note, setNote] = useState(currentNote ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await updateProjectHealth(tenantSlug, projectId, {
        health,
        note: note || undefined,
      });
      if (result.error) setError(result.error);
      else onDone();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 mt-2 p-2 rounded bg-slate-50 dark:bg-slate-800/50">
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Health:</span>
        {HEALTH_OPTIONS.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => setHealth(opt.value)}
            className={`px-2 py-1 text-sm rounded border ${
              health === opt.value
                ? "border-slate-900 dark:border-slate-100 bg-slate-200 dark:bg-slate-700"
                : "border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Optional note (e.g. On track, Blocked on API)"
        className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm"
        maxLength={200}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="px-3 py-1.5 text-sm rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </form>
  );
}
