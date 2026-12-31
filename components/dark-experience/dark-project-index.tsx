import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/types";

export function DarkProjectIndex({ projects, featured = false }: { projects: Project[]; featured?: boolean }) {
  const Heading = featured ? "h3" : "h2";
  return (
    <div className="work-index hidden dark:grid">
      {projects.map((project, index) => (
        <article key={project.slug}>
          <Link className="work-entry" href={`/projects/${project.slug}`}>
            <div className="work-print" style={{ backgroundImage: `url(/images/${project.diagram || "circuit"}.svg)` }}>
              <span className="folio-label">Fig. {String(index+1).padStart(2,"0")}</span>
            </div>
            <div className="work-details">
              <div className="folio-label"><span>{project.category.replaceAll("-", " ")}</span><span>{project.period}</span></div>
              <Heading>{project.title}<ArrowUpRight /></Heading>
              <p>{project.tagline}</p>
              <span className="folio-link">Read case study <ArrowUpRight size={17} /></span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
