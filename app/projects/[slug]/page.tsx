import type { Metadata } from "next";
import type { ProjectLink } from "@/data/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FileText, Globe } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { getProject, getProjects, getPublicProfile } from "@/lib/content/public-site";
import type { Project } from "@/data/types";
import { StatusBadge } from "@/components/status-badge";
import { ProjectDiagram } from "@/components/project-diagram";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Reveal } from "@/components/reveal";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, profile] = await Promise.all([getProject(slug), getPublicProfile()]);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} — ${profile.name}`,
      description: project.summary,
      type: "article",
    },
  };
}

// The CMS link schema omits the placeholder flag from older seed records.
function isSampleLink(link: ProjectLink) {
  return link.placeholder || link.href.startsWith("https://github.com/your-username/") || link.href === "https://example.com/composer";
}

const linkIcons = {
  github: GitHubIcon,
  demo: Globe,
  docs: FileText,
  writeup: FileText,
} as const;

const categoryLabels = {
  research: "Research project",
  software: "Software",
  simulation: "Simulation",
  "open-source": "Open source",
  coursework: "Coursework",
  hardware: "Hardware / signal processing",
} as const;

/** Numbered case-study section. */
function Section({
  number,
  title,
  children,
  id,
}: {
  number: string;
  title: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal>
      <section aria-labelledby={id} className="atlas-case-section border-t border-line py-9 first:border-t-0">
        <div className="flex items-baseline gap-3">
          <span aria-hidden="true" className="font-mono text-xs text-ink-faint dark:text-accent-2">
            {number}
          </span>
          <h2 id={id} className="font-display text-xl font-semibold tracking-tight text-ink">
            {title}
          </h2>
        </div>
        <div className="mt-4 lg:pl-8">{children}</div>
      </section>
    </Reveal>
  );
}

function BulletList({ items, marker = "—" }: { items: string[]; marker?: string }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-baseline gap-3 leading-relaxed text-ink-secondary">
          <span aria-hidden="true" className="shrink-0 text-accent">
            {marker}
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const [project, profile, projects] = await Promise.all([getProject(slug), getPublicProfile(), getProjects()]);
  if (!project) notFound();

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.summary,
    author: { "@type": "Person", name: profile.name },
    programmingLanguage: project.technologies,
    url: `${profile.siteUrl}/projects/${project.slug}`,
  };

  // LOCAL case-study section numbering (Overview, Problem, …) — deliberately
  // independent of the global navigation index in lib/navigation.ts.
  let sectionNumber = 0;
  const next = () => String(++sectionNumber).padStart(2, "0");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }} />

      {/* Header */}
      <div data-zone="projects" className="relative border-b border-line">
        <div className="container-page relative py-12 sm:py-16">
          <Reveal>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm text-ink-faint transition-colors hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All projects
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="section-label">{categoryLabels[project.category]}</span>
              <StatusBadge status={project.status} />
              <span className="meta-label">{project.period}</span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl dark:text-[clamp(2rem,5vw,4rem)] dark:leading-[1.06] dark:tracking-[-.04em]">
              {project.title}
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-ink-secondary">{project.tagline}</p>

            {/* Instrument readouts (dark) / report metadata (light) */}
            {project.metrics && (
              <dl className="mt-8 flex flex-wrap gap-3">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="panel min-w-[8.5rem] px-4 py-3 dark:border-accent/20"
                  >
                    <dt className="meta-label">{metric.label}</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-ink dark:text-accent">{metric.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className={`mt-8 flex flex-wrap items-center gap-3 ${project.links.some((link) => !isSampleLink(link)) ? "" : "dark:hidden"}`}>
              {project.links.map((link) => {
                const Icon = linkIcons[link.kind];
                return (
                  <span key={link.href} className={`inline-flex items-center gap-2 ${isSampleLink(link) ? "dark:hidden" : ""}`}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs"
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {link.label}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                    {link.placeholder && <PlaceholderNote file="data/projects.ts" />}
                  </span>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>

      <article data-zone="projects" className="container-page py-10 sm:py-12 dark:py-16">
        <Section number={next()} title="Overview" id="overview">
          <p className="max-w-3xl leading-[1.85] text-ink-secondary">{project.summary}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded border border-line bg-raised px-2 py-1 font-mono text-[0.6875rem] text-ink-secondary"
              >
                {tech}
              </span>
            ))}
          </div>
          {project.collaborators && project.collaborators.length > 0 && (
            <p className="mt-4 text-sm text-ink-faint">Collaborators: {project.collaborators.join(", ")}</p>
          )}
        </Section>

        <Section number={next()} title="Problem" id="problem">
          <p className="max-w-3xl leading-[1.85] text-ink-secondary">{project.problem}</p>
        </Section>

        <Section number={next()} title="Motivation" id="motivation">
          <p className="max-w-3xl leading-[1.85] text-ink-secondary">{project.motivation}</p>
        </Section>

        {project.diagram && (
          <Section number={next()} title="System schematic" id="schematic">
            <ProjectDiagram kind={project.diagram} title={project.tagline} />
          </Section>
        )}

        <Section number={next()} title="Architecture" id="architecture">
          <div className="max-w-3xl space-y-4 leading-[1.85] text-ink-secondary">
            {project.architecture.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </Section>

        <Section number={next()} title="Key features" id="features">
          <BulletList items={project.features} marker="▹" />
        </Section>

        <Section number={next()} title="Challenges" id="challenges">
          <BulletList items={project.challenges} />
        </Section>

        <Section number={next()} title="Results" id="results">
          <BulletList items={project.results} marker="✓" />
        </Section>

        {project.limitations && project.limitations.length > 0 && (
          <Section number={next()} title="Limitations" id="limitations">
            <BulletList items={project.limitations} />
          </Section>
        )}

        {project.futureWork && project.futureWork.length > 0 && (
          <Section number={next()} title="Future work" id="future-work">
            <BulletList items={project.futureWork} marker="→" />
          </Section>
        )}

        {/* Prev / next navigation */}
        <ProjectPagination slug={project.slug} projects={projects} />
      </article>
    </>
  );
}

function ProjectPagination({ slug, projects }: { slug: string; projects: Project[] }) {
  const index = projects.findIndex((p) => p.slug === slug);
  const prev = index > 0 ? projects[index - 1] : null;
  const nextProject = index < projects.length - 1 ? projects[index + 1] : null;
  return (
    <nav aria-label="Project navigation" className="mt-6 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
      {prev ? (
        <Link href={`/projects/${prev.slug}`} className="panel panel-interactive group p-5">
          <p className="meta-label">← Previous</p>
          <p className="mt-1.5 font-display font-semibold text-ink group-hover:text-accent">{prev.title}</p>
        </Link>
      ) : (
        <div aria-hidden="true" />
      )}
      {nextProject && (
        <Link href={`/projects/${nextProject.slug}`} className="panel panel-interactive group p-5 text-right">
          <p className="meta-label">Next →</p>
          <p className="mt-1.5 font-display font-semibold text-ink group-hover:text-accent">{nextProject.title}</p>
        </Link>
      )}
    </nav>
  );
}
