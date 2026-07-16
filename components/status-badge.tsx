import type { ProjectStatus } from "@/data/types";
import { cn } from "@/lib/utils";

const statusConfig: Record<ProjectStatus, { label: string; dot: string }> = {
  active: { label: "Active", dot: "bg-emerald-500 dark:bg-emerald-400" },
  "in-progress": { label: "In progress", dot: "bg-amber-500 dark:bg-amber-400" },
  completed: { label: "Completed", dot: "bg-accent-2 dark:bg-accent" },
  archived: { label: "Archived", dot: "bg-ink-faint" },
  planned: { label: "Planned", dot: "bg-ink-faint" },
};

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          config.dot,
          (status === "active" || status === "in-progress") && "dark:animate-pulse-soft",
        )}
      />
      {config.label}
    </span>
  );
}
