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

export function DarkHomeExperience({ profile, projects, researchAreas, writingPosts, settings }: DarkHomeExperienceProps) {
  const featured = projects.filter((project) => project.featured);
  const config = new Map(settings.homeSections.map((item, index) => [item.label, { visible: item.value.toLowerCase() !== "no", order: index }]));
  const sectionProps = (id: string) => ({ hidden: config.get(id)?.visible === false, style: { order: config.get(id)?.order ?? 99 } });
  const nameParts = profile.name.trim().split(/\s+/);
  const lastName = nameParts.pop() ?? "";
  const firstName = nameParts.join(" ");

  return (
    <div className="dark-atlas-home hidden flex-col dark:flex">
      <section {...sectionProps("hero")} data-atlas-zone="hero" className="atlas-hero relative min-h-[calc(100svh-4rem)] overflow-hidden border-b border-line/60">
        <div className="atlas-hero__visual absolute inset-0" aria-hidden="true">
          <div className="atlas-hero__fallback" />
          <QuantumStateVisual />
        </div>

        <div className="container-wide relative flex min-h-[calc(100svh-4rem)] flex-col justify-between pb-7 pt-12 sm:pb-9 sm:pt-20 lg:pt-16">
          <div className="grid items-end gap-8 lg:grid-cols-[1.22fr_.78fr]">
            <div className="relative z-10">
              <p className="atlas-kicker">
                <span>State 00</span>
                <span className="atlas-kicker__line" />
                <span>Quantum systems researcher</span>
              </p>
              <h1 aria-label={profile.name} className="atlas-hero__title mt-8 font-display font-semibold uppercase leading-[.78] tracking-[-.075em] text-ink">
                <span className="block">{firstName}</span>
                <span className="atlas-hero__surname block">{lastName}</span>
              </h1>
              <p className="mt-8 max-w-[38rem] text-balance text-lg leading-relaxed text-ink-secondary sm:text-xl">
                {profile.headline}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={profile.ctaPrimaryHref || "/projects"} className="atlas-primary-action group">
                  <span>{profile.ctaPrimaryLabel || "Explore the work"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link href={profile.ctaSecondaryHref || "/contact"} className="atlas-text-action">
                  {profile.ctaSecondaryLabel || "Open a channel"}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <aside className="atlas-hero__readout relative z-10 lg:justify-self-end" aria-label="Current research status">
              <div className="atlas-readout__head">
                <span className="atlas-status-dot" />
                <span>Research channel active</span>
                <span className="ml-auto text-ink-faint">|ψ〉 0.742</span>
              </div>
              <dl className="atlas-readout__list">
                <div><dt>Role</dt><dd>{profile.role}</dd></div>
                <div><dt>Institute</dt><dd>{profile.institution}</dd></div>
                <div><dt>Location</dt><dd><MapPin className="h-3 w-3" aria-hidden="true" />{profile.location}</dd></div>
                <div><dt>Availability</dt><dd>{profile.availability || profile.openTo}</dd></div>
              </dl>
              <ul className="atlas-socials" aria-label="External profiles">
                {profile.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} aria-label={link.label} title={link.label} {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      <SocialIcon name={link.icon} className="h-4 w-4" />
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          </div>

          <div className="atlas-hero__foot mt-14 flex items-end justify-between border-t border-line/70 pt-5">
            <p className="max-w-sm font-mono text-[.625rem] uppercase leading-relaxed tracking-[.13em] text-ink-faint">
              Interference / entanglement / scientific software<br />One field. Multiple observable states.
            </p>
            <a href="#selected-work" className="atlas-scroll-cue" aria-label="Scroll to selected work">
              <span>Observe</span><ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section {...sectionProps("focus")} data-atlas-zone="hero" aria-label="Current focus" className="atlas-focus border-b border-line/60">
        <div className="container-wide grid gap-5 py-8 sm:grid-cols-[12rem_1fr] sm:items-start">
          <p className="atlas-kicker pt-1"><span>Live inquiry</span></p>
          <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
            {profile.currentFocus.map((item, index) => (
              <li key={item} className="group flex gap-4 text-sm leading-relaxed text-ink-secondary">
                <span className="font-mono text-[.625rem] text-accent-2">F{String(index + 1).padStart(2, "0")}</span>
                <span className="transition-colors group-hover:text-ink">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section {...sectionProps("projects")} id="selected-work" data-atlas-zone="projects" className="atlas-story-section scroll-mt-16 py-20 sm:py-28">
        <div className="container-wide">
          <AtlasSectionHeading number="01" eyebrow="Selected systems" title="Experiments built to be inspected." description="Architecture, constraints, and results are part of the work—not details hidden behind a thumbnail." />
          <div className="mt-14 sm:mt-20">
            {featured.map((project, index) => (
              <article key={project.slug} className="atlas-project grid border-t border-line/70 py-12 sm:py-16 lg:grid-cols-[minmax(0,.83fr)_minmax(0,1.17fr)] lg:gap-14">
                <div className="atlas-project__copy lg:sticky lg:top-24 lg:self-start">
                  <div className="flex items-center gap-3 font-mono text-[.625rem] uppercase tracking-[.16em] text-ink-faint">
                    <span className="text-accent">EXP/{String(index + 1).padStart(2, "0")}</span>
                    <span>{project.category}</span>
                    <span className="h-px flex-1 bg-line" />
                    <span>{project.status}</span>
                  </div>
                  <h3 className="mt-7 max-w-xl font-display text-3xl font-semibold leading-[1.05] tracking-[-.04em] text-ink sm:text-5xl">{project.title}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-secondary">{project.tagline}</p>
                  <p className="mt-7 max-w-xl leading-[1.75] text-ink-secondary">{project.summary}</p>
                  <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[.625rem] uppercase tracking-[.11em] text-ink-faint">
                    {project.technologies.slice(0, 6).map((technology) => <li key={technology}>{technology}</li>)}
                  </ul>
                  <Link href={`/projects/${project.slug}`} className="atlas-case-link group mt-9">
                    Inspect case study <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
                <div className="atlas-project__system mt-10 lg:mt-0">
                  <div className="atlas-project__screen">
                    <div className="atlas-project__screen-head"><span>Architecture preview</span><span>{project.period}</span></div>
                    {project.diagram ? <ProjectDiagram kind={project.diagram} title={project.tagline} /> : <div className="atlas-project__empty">SYSTEM MAP / PENDING</div>}
                  </div>
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div><p className="meta-label">Problem vector</p><p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-secondary">{project.problem}</p></div>
                    <div><p className="meta-label">Observed result</p><p className="mt-2 text-sm leading-relaxed text-ink-secondary">{project.results[0] || "Validation in progress."}</p></div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <Link href="/projects" className="atlas-index-link">View the complete project index <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </section>

      <section {...sectionProps("research")} data-atlas-zone="research" className="atlas-story-section border-y border-line/60 bg-surface/30 py-20 sm:py-28">
        <div className="container-wide">
          <AtlasSectionHeading number="02" eyebrow="Research coordinates" title="Questions form the map." description="Move through the current lines of inquiry. Each coordinate resolves into topics and related systems." />
          <div className="mt-14 sm:mt-20">
            <ResearchConstellation areas={researchAreas} projects={projects} />
          </div>
          <Link href="/research" className="atlas-index-link mt-10">Open the research index <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </section>

      <section {...sectionProps("writing")} data-atlas-zone="writing" className="atlas-story-section py-20 sm:py-28">
        <div className="container-wide">
          <AtlasSectionHeading number="03" eyebrow="Field notes" title="Writing as a test of understanding." description="Explanations of protocols, simulation internals, and the decisions behind the systems." />
          <div className="mt-14 border-t border-line/70">
            {writingPosts.slice(0, 4).map((post, index) => (
              <article key={post.slug} className="atlas-writing-row">
                <span className="font-mono text-[.625rem] text-accent-2">N{String(index + 1).padStart(2, "0")}</span>
                <time dateTime={post.date} className="meta-label">{formatDate(post.date)}</time>
                <Link href={`/writing/${post.slug}`} className="group">
                  <h3 className="font-display text-xl font-medium tracking-[-.025em] text-ink transition-colors group-hover:text-accent sm:text-2xl">{post.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">{post.description}</p>
                </Link>
                <span className="font-mono text-[.625rem] uppercase tracking-[.1em] text-ink-faint">{post.readingTime}</span>
              </article>
            ))}
          </div>
          <Link href="/writing" className="atlas-index-link mt-10">Read all notes <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </section>

      <section {...sectionProps("contact")} data-atlas-zone="contact" className="atlas-contact border-t border-line/60 py-24 sm:py-32">
        <div className="container-wide">
          <p className="atlas-kicker"><span>State 04</span><span className="atlas-kicker__line" /><span>Open channel</span></p>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h2 className="max-w-4xl text-balance font-display text-4xl font-semibold leading-[.98] tracking-[-.055em] text-ink sm:text-6xl lg:text-7xl">An interesting problem is enough reason to talk.</h2>
              <p className="mt-6 max-w-xl leading-relaxed text-ink-secondary">{profile.openTo || "Open to research internships, collaboration, and scientific software work."}</p>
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
      <div><span className="font-mono text-xs text-accent">/{number}</span><p className="mt-2 font-mono text-[.625rem] uppercase tracking-[.16em] text-ink-faint">{eyebrow}</p></div>
      <div>
        <h2 className="max-w-4xl text-balance font-display text-4xl font-semibold leading-[.98] tracking-[-.055em] text-ink sm:text-6xl lg:text-7xl">{title}</h2>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">{description}</p>
      </div>
    </header>
  );
}
