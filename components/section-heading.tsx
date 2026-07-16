import type { ReactNode } from "react";

interface SectionHeadingProps {
  /** Section number, e.g. "01" — rendered as an academic margin number. */
  number?: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  /** Heading level for the title (default h2). */
  as?: "h1" | "h2";
}

/**
 * Standard section heading.
 * Light: numbered editorial heading with a hairline rule.
 * Dark: instrument-panel readout label with an accent tick.
 */
export function SectionHeading({ number, eyebrow, title, description, as = "h2" }: SectionHeadingProps) {
  const Title = as;
  return (
    <div className="mb-10">
      <div className="flex items-baseline gap-3">
        {number && (
          <span aria-hidden="true" className="font-mono text-xs text-ink-faint dark:text-accent-2">
            {number}
          </span>
        )}
        <p className="section-label">
          <span aria-hidden="true" className="mr-2 hidden text-accent-2 dark:inline">
            ▸
          </span>
          {eyebrow}
        </p>
      </div>
      <Title className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
        {title}
      </Title>
      {description && <p className="mt-3 max-w-2xl leading-relaxed text-ink-secondary">{description}</p>}
      <div aria-hidden="true" className="mt-6 h-px w-full bg-line dark:bg-gradient-to-r dark:from-accent/40 dark:via-line dark:to-transparent" />
    </div>
  );
}
