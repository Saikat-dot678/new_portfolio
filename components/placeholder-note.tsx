import { PencilLine } from "lucide-react";

/**
 * Visible marker for template content that still needs real data.
 * Keeps the site honest: unverified entries are never presented as fact.
 */
export function PlaceholderNote({ file }: { file: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong px-2.5 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-ink-faint">
      <PencilLine className="h-3 w-3" aria-hidden="true" />
      Placeholder · edit {file}
    </span>
  );
}
