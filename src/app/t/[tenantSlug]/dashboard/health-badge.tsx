import type { ProjectHealth } from "@/lib/db/schema";

type Props = { health: ProjectHealth; note?: string | null };

const STYLES: Record<NonNullable<ProjectHealth>, string> = {
  green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  yellow: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  red: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export function HealthBadge({ health, note }: Props) {
  if (!health) {
    return (
      <span className="text-xs text-slate-400 dark:text-slate-500 italic">No status</span>
    );
  }
  return (
    <span className="inline-flex flex-col gap-0.5">
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${STYLES[health]}`}
      >
        {health}
      </span>
      {note && (
        <span className="text-xs text-slate-500 dark:text-slate-400 max-w-[200px] truncate" title={note}>
          {note}
        </span>
      )}
    </span>
  );
}
