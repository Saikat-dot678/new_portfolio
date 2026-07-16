import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/types";
import { StatusBadge } from "./status-badge";

const categoryLabels: Record<Project["category"], string> = {
  research: "Research",
  software: "Software",
  simulation: "Simulation",
  "open-source": "Open source",
  coursework: "Coursework",
  hardware: "Hardware / DSP",
};

/**
 * Project list card.
 * Light: an index entry from a technical report — title, abstract, metadata.
 * Dark: an experiment tile on an instrument panel.
 */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article data-project-category={project.category} className="project-system-card panel panel-interactive group relative flex h-full flex-col overflow-hidden p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden="true" className="font-mono text-xs text-ink-faint dark:text-accent-2">
          {String(index + 1).padStart(2, "0")}
        </span>
        <StatusBadge status={project.status} />
      </div>

      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
        <Link href={`/projects/${project.slug}`} className="focus-visible:outline-none">
          {/* Stretched link — the whole card is clickable */}
          <span className="absolute inset-0" aria-hidden="true" />
          {project.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-accent-2 dark:text-accent-2">{project.tagline}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-secondary">{project.summary}</p>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {project.technologies.slice(0, 4).map((tech) => (
          <span
            key={tech}
            className="rounded border border-line bg-raised px-2 py-0.5 font-mono text-[0.6875rem] text-ink-secondary"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="mt-5 hidden items-center gap-1.5 border-t border-line pt-4 dark:flex" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {project.technologies.slice(0, 3).map((tech, itemIndex) => (
          <span key={tech} className="contents"><span className="font-mono text-[0.55rem] uppercase tracking-[0.08em] text-ink-faint">{tech}</span>{itemIndex < Math.min(project.technologies.length, 3) - 1 && <span className="h-px min-w-3 flex-1 bg-gradient-to-r from-accent/50 to-accent-2/30" />}</span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <span className="meta-label">
          {categoryLabels[project.category]} · {project.period}
        </span>
        <span className="flex items-center gap-1 text-sm font-medium text-accent">
          Case study
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </article>
  );
}
