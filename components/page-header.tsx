import type { ReactNode } from "react";
import { Reveal } from "./reveal";
import { RouteIndex } from "./route-index";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  /** Background-field zone for dark mode (defaults to the neutral hero tint). */
  zone?: "hero" | "projects" | "research" | "writing" | "contact";
}

/** Hero block used at the top of every inner page. */
export function PageHeader({ eyebrow, title, description, zone = "hero" }: PageHeaderProps) {
  return (
    <div data-zone={zone} className="relative border-b border-line">
      <div className="container-page relative py-14 sm:py-20 dark:py-16 sm:dark:py-24">
        <Reveal>
          <p className="section-label dark:hidden">{eyebrow}</p>
          <p className="atlas-kicker hidden dark:flex">
            {/* Global section index, derived from the centralized nav order. */}
            <RouteIndex />
            <span className="atlas-kicker__line" aria-hidden="true" />
            <span>{eyebrow}</span>
          </p>
          <h1 className="atlas-page-title mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl dark:mt-6">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-secondary dark:mt-6">{description}</p>
          )}
        </Reveal>
      </div>
    </div>
  );
}
