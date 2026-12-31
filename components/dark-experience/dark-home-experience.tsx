import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import type { Project, ResearchArea } from "@/data/types";
import type { PublicProfile, PublicWriting } from "@/lib/content/public-site";
import type { SettingsData } from "@/lib/content/schemas";
import { formatDate } from "@/lib/format";
import { SocialIcon } from "@/components/icons";
import { ProjectDiagram } from "@/components/project-diagram";
import { ResearchConstellation } from "@/components/visuals/research-constellation";
import { QuantumStateVisual } from "./quantum-state-visual";

type PublicResearchArea = ResearchArea & { relatedProjectSlugs: string[]; featured: boolean };

interface DarkHomeExperienceProps {
  profile: PublicProfile;
  projects: Project[];
  researchAreas: PublicResearchArea[];
  writingPosts: PublicWriting[];
  settings: SettingsData;
}

/**
 * Dark-mode home: an editorial "computational research space".
 * Same MongoDB-backed data as the light home — only the presentation differs.
 */
export function DarkHomeExperience({ profile, projects, researchAreas, writingPosts, settings }: DarkHomeExperienceProps) {
  const featured = projects.filter((project) => project.featured);
  const config = new Map(settings.homeSections.map((item, index) => [item.label, { visible: item.value.toLowerCase() !== "no", order: index }]));
  const sectionProps = (id: string) => ({ hidden: config.get(id)?.visible === false, style: { order: config.get(id)?.order ?? 99 } });

  return (
    <div className="hidden flex-col dark:flex">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section {...sectionProps("hero")} data-zone="hero" className="relative border-b border-line">
        <div className="container-wide grid gap-10 pb-14 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] lg:items-center lg:gap-16 lg:pb-20">
          <div>
            <p className="atlas-kicker">
              <span>Quantum computing</span>
              <span className="atlas-kicker__line" aria-hidden="true" />
              <span>Cryptography · Scientific software</span>
            </p>
            <h1 className="atlas-hero-title mt-7 font-display font-semibold">
              {profile.name}
            </h1>
            <p className="mt-4 font-mono text-xs uppercase tracking-[.14em] text-accent">{profile.role}</p>
            <p className="mt-7 max-w-[36rem] text-balance text-lg leading-relaxed text-ink-secondary sm:text-xl">
              {profile.headline}
            </p>
            <p className="mt-4 max-w-[36rem] text-sm leading-[1.8] text-ink-secondary">{profile.intro}</p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href={profile.ctaPrimaryHref || "/projects"} className="atlas-primary-action group">
                <span>{profile.ctaPrimaryLabel || "View projects"}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link href={profile.ctaSecondaryHref || "/contact"} className="atlas-text-action">
                {profile.ctaSecondaryLabel || "Get in touch"}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <ul className="atlas-socials mt-6 -ml-2" aria-label="External profiles">
              {profile.links.filter((link) => !link.placeholder).map((link) => (
                <li key={link.label}>
                  <a href={link.href} aria-label={link.label} title={link.label} {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <SocialIcon name={link.icon} className="h-4 w-4" />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* The one signature visual: a bounded quantum-state portrait, plus real status */}
          <div className="flex flex-col gap-4">
            <figure className="atlas-visual aspect-[4/3.4] sm:aspect-square lg:aspect-[4/4.4]">
              <QuantumStateVisual />
              <figcaption className="atlas-visual__caption">
                <span>Single-qubit state, projected</span>
                <span className="hidden sm:motion-safe:inline">Pointer shifts the phase</span>
              </figcaption>
            </figure>
            <div className="atlas-panel" aria-label="Current status">
              <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2.5">
                <span className="atlas-status">
                  <span className="atlas-status__dot" aria-hidden="true" />
                  {profile.availability || "Open to research opportunities"}
                </span>
              </div>
              <dl>
                <div className="atlas-panel__row">
                  <dt>Institute</dt>
                  <dd>{profile.institution}</dd>
                </div>
                <div className="atlas-panel__row">
                  <dt>Degree</dt>
                  <dd>{profile.degree}{profile.gradPeriod ? `, ${profile.gradPeriod}` : ""}</dd>
                </div>
                <div className="atlas-panel__row">
                  <dt>Location</dt>
                  <dd><MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />{profile.location}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="container-wide flex items-end justify-between border-t border-line/70 pb-6 pt-5">
          <p className="max-w-sm font-mono text-[.625rem] uppercase leading-relaxed tracking-[.13em] text-ink-faint">
            Simulation · protocols · systems — the same field, studied from three sides.
          </p>
          <a href="#selected-work" className="atlas-scroll-cue" aria-label="Scroll to selected work">
            <span>Selected work</span><ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* ── Current focus ────────────────────────────────────────────────── */}
      <section {...sectionProps("focus")} data-zone="hero" aria-label="Current focus" className="border-b border-line">
        <div className="container-wide grid gap-5 py-8 sm:grid-cols-[12rem_1fr] sm:items-start">
          <p className="atlas-kicker pt-1"><span>Currently working on</span></p>
          <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
            {profile.currentFocus.map((item, index) => (
              <li key={item} className="group flex gap-4 text-sm leading-relaxed text-ink-secondary">
                <span className="font-mono text-[.625rem] text-accent-2" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span className="transition-colors group-hover:text-ink">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Featured projects ────────────────────────────────────────────── */}
      <section {...sectionProps("projects")} id="selected-work" data-zone="projects" className="scroll-mt-16 py-20 sm:py-28">
        <div className="container-wide">
          <AtlasSectionHeading
            number="01"
            eyebrow="Selected work"
            title="Systems built to be inspected."
            description="Architecture, constraints, and results are part of the work — not details hidden behind a thumbnail. Each project links to a full case study."
          />
          <div className="mt-14 sm:mt-20">
            {featured.map((project, index) => (
              <article key={project.slug} className="atlas-project grid grid-cols-1 border-t border-line py-12 sm:py-16 lg:grid-cols-[minmax(0,.83fr)_minmax(0,1.17fr)] lg:gap-14">
                <div className="atlas-project__copy lg:sticky lg:top-24 lg:self-start">
                  <div className="flex items-center gap-3 font-mono text-[.625rem] uppercase tracking-[.16em] text-ink-faint">
                    <span className="text-accent">{String(index + 1).padStart(2, "0")}</span>
                    <span>{project.category}</span>
                    <span className="h-px flex-1 bg-line" aria-hidden="true" />
                    <span>{project.status}</span>
                  </div>
                  <h3 className="mt-7 max-w-xl font-display text-3xl font-semibold leading-[1.05] tracking-[-.04em] text-ink sm:text-5xl">{project.title}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-secondary">{project.tagline}</p>
                  <p className="mt-7 max-w-xl leading-[1.75] text-ink-secondary">{project.summary}</p>
                  <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[.625rem] uppercase tracking-[.11em] text-ink-faint" aria-label="Technologies">
                    {project.technologies.slice(0, 6).map((technology) => <li key={technology}>{technology}</li>)}
                  </ul>
                  <Link href={`/projects/${project.slug}`} className="atlas-case-link group mt-9">
                    Read the case study <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
                <div className="mt-10 lg:mt-0">
                  <div className="atlas-project__screen">
                    <div className="atlas-project__screen-head"><span>System schematic</span><span>{project.period}</span></div>
                    {project.diagram ? <ProjectDiagram kind={project.diagram} title={project.tagline} /> : <div className="atlas-project__empty">Schematic pending</div>}
                  </div>
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div><p className="meta-label">Problem</p><p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-secondary">{project.problem}</p></div>
                    <div><p className="meta-label">Result</p><p className="mt-2 text-sm leading-relaxed text-ink-secondary">{project.results[0] || "Validation in progress."}</p></div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <Link href="/projects" className="atlas-index-link">
            View all projects <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ── Research map ─────────────────────────────────────────────────── */}
      <section {...sectionProps("research")} data-zone="research" className="border-y border-line bg-surface/30 py-20 sm:py-28">
        <div className="container-wide">
          <AtlasSectionHeading
            number="02"
            eyebrow="Research"
            title="Research interests"
            description="Choose an area to explore the questions I’m working on and the systems I’ve built to study them."
          />
          <div className="mt-14 sm:mt-20">
            <ResearchConstellation areas={researchAreas} projects={projects} />
          </div>
          <Link href="/research" className="atlas-index-link mt-10">
            Open the research index <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ── Writing ──────────────────────────────────────────────────────── */}
      <section {...sectionProps("writing")} data-zone="writing" className="py-20 sm:py-28">
        <div className="container-wide">
          <AtlasSectionHeading
            number="03"
            eyebrow="Writing"
            title="Writing as a test of understanding."
            description="Explanations of protocols, simulation internals, and the decisions behind the systems."
          />
          <div className="mt-14 border-t border-line">
            {writingPosts.slice(0, 4).map((post, index) => (
              <article key={post.slug} className="atlas-writing-row">
                <span className="font-mono text-[.625rem] text-accent-2" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <time dateTime={post.date} className="meta-label">{formatDate(post.date)}</time>
                <Link href={`/writing/${post.slug}`} className="group">
                  <h3 className="font-display text-xl font-medium tracking-[-.025em] text-ink transition-colors group-hover:text-accent sm:text-2xl">{post.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">{post.description}</p>
                </Link>
                <span className="font-mono text-[.625rem] uppercase tracking-[.1em] text-ink-faint">{post.readingTime}</span>
              </article>
            ))}
          </div>
          <Link href="/writing" className="atlas-index-link mt-10">
            Read all notes <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ── Contact ──────────────────────────────────────────────────────── */}
      <section {...sectionProps("contact")} data-zone="contact" className="border-t border-line py-24 sm:py-32">
        <div className="container-wide">
          <p className="atlas-kicker"><span>04</span><span className="atlas-kicker__line" aria-hidden="true" /><span>Contact</span></p>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h2 className="atlas-section-title max-w-4xl text-balance font-display font-semibold text-ink">
                An interesting problem is enough reason to talk.
              </h2>
              <p className="mt-6 max-w-xl leading-relaxed text-ink-secondary">
                {profile.openTo || "Open to research internships, collaboration, and scientific software work."}
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 lg:items-end">
              <a href={`mailto:${profile.email}`} className="atlas-primary-action">{profile.email}<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
              <Link href="/contact" className="atlas-text-action">Contact details</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function AtlasSectionHeading({ number, eyebrow, title, description }: { number: string; eyebrow: string; title: string; description: string }) {
  return (
    <header className="atlas-section-heading grid gap-6 lg:grid-cols-[10rem_1fr]">
      <div>
        <span className="font-mono text-xs text-accent" aria-hidden="true">/{number}</span>
        <p className="mt-2 font-mono text-[.625rem] uppercase tracking-[.16em] text-ink-faint">{eyebrow}</p>
      </div>
      <div>
        <h2 className="atlas-section-title max-w-4xl text-balance font-display font-semibold text-ink">{title}</h2>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">{description}</p>
      </div>
    </header>
  );
}
