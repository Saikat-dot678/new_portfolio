import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/data/types";
import { ProjectDiagram } from "@/components/project-diagram";

export function DarkProjectIndex({ projects }: { projects: Project[] }) {
  return (
    <div className="hidden dark:block">
      {projects.map((project, index) => (
        <article key={project.slug} data-zone="projects" className="atlas-index-project border-b border-line py-12 first:pt-0 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14">
            <div className={index % 2 ? "lg:order-2" : ""}>
              <p className="flex items-center gap-3 font-mono text-[.625rem] uppercase tracking-[.16em] text-ink-faint">
                <span className="text-accent">{String(index + 1).padStart(2, "0")}</span><span>{project.category}</span><span className="h-px flex-1 bg-line" aria-hidden="true" /><span>{project.status}</span>
              </p>
              <h2 className="mt-6 font-display text-3xl font-semibold leading-[1.02] tracking-[-.045em] text-ink sm:text-5xl">{project.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-secondary">{project.tagline}</p>
              <p className="mt-6 max-w-xl leading-[1.75] text-ink-secondary">{project.summary}</p>
              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[.625rem] uppercase tracking-[.1em] text-ink-faint">
                {project.technologies.slice(0, 6).map((technology) => <li key={technology}>{technology}</li>)}
              </ul>
              <Link href={`/projects/${project.slug}`} className="atlas-case-link group mt-8">Read the case study <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
            </div>
            <div className={`atlas-project__screen ${index % 2 ? "lg:order-1" : ""}`}>
              <div className="atlas-project__screen-head"><span>System schematic</span><span>{project.period}</span></div>
              {project.diagram ? <ProjectDiagram kind={project.diagram} title={project.tagline} /> : <div className="atlas-project__empty">Schematic pending</div>}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
