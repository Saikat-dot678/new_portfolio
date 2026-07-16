import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { getPageMetadata, getProjects, getPublicProfile, getResearchAreas, getSiteSettings, getWriting } from "@/lib/content/public-site";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { ProjectCard } from "@/components/project-card";
import { SocialIcon } from "@/components/icons";
import { DarkHomeExperience } from "@/components/dark-experience/dark-home-experience";
import { formatDate } from "@/lib/format";

export const generateMetadata = () => getPageMetadata("home");

export default async function HomePage() {
  const [profile, projects, researchAreas, writingPosts, settings] = await Promise.all([getPublicProfile(), getProjects(), getResearchAreas(), getWriting(), getSiteSettings()]);
  const featuredProjects = projects.filter((project) => project.featured);
  const sectionConfig = new Map(settings.homeSections.map((item, index) => [item.label, { visible: item.value.toLowerCase() !== "no", order: index }]));
  const sectionProps = (id: string) => ({ hidden: sectionConfig.get(id)?.visible === false, style: { order: sectionConfig.get(id)?.order ?? 99 } });
  return (
    <>
      <DarkHomeExperience profile={profile} projects={projects} researchAreas={researchAreas} writingPosts={writingPosts} settings={settings} />
      <div className="flex flex-col dark:hidden">
      {/* ────────────────────────────── Hero ────────────────────────────── */}
      <section {...sectionProps("hero")} className="dark-hero relative overflow-hidden border-b border-line">
        {/* Dark mode: particle field + lab grid behind the hero */}
        <div aria-hidden="true" className="lab-grid pointer-events-none absolute inset-0 hidden dark:block" />

        <div className="container-wide relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr] lg:items-center lg:gap-16">
          <Reveal>
            <p className="section-label">
              <span aria-hidden="true" className="mr-2 hidden text-accent-2 dark:inline">▸</span>
              Quantum Computing · Cryptography · Scientific Software
            </p>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              {profile.name}
              <span className="mt-3 block text-xl font-normal text-ink-secondary sm:text-2xl dark:font-mono dark:text-lg dark:text-accent">
                <span className="dark:hidden">{profile.role}</span>
                <span className="hidden dark:inline">
                  {profile.role}
                  <span className="animate-blink" aria-hidden="true">_</span>
                </span>
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-ink-secondary">
              {profile.headline}
            </p>
            <p className="mt-4 max-w-xl leading-relaxed text-ink-secondary">{profile.intro}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/projects" className="btn-primary">
                View projects
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/contact" className="btn-secondary">
                Get in touch
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap items-center gap-2">
              {profile.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-accent hover:text-accent"
                    title={link.placeholder ? `${link.label} (placeholder — update data/profile.ts)` : link.label}
                    {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <SocialIcon name={link.icon} className="h-3.5 w-3.5" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Right column: author panel (light) / instrument panel (dark) */}
          <Reveal delay={150}>
            <div className="quantum-instrument panel relative overflow-hidden">
              {/* Light: monogram plate. Dark: live Bloch sphere. */}
              <div className="relative flex h-56 items-center justify-center border-b border-line bg-raised sm:h-64">
                <div className="dark:hidden" aria-hidden="true">
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-accent/30 bg-surface">
                    <span className="font-display text-4xl font-semibold text-accent">
                      {profile.name.split(" ").map((n) => n[0]).join("")}
                    </span>
                  </div>
                </div>
                <div className="absolute right-3 top-3 hidden items-center gap-2 rounded border border-accent/20 bg-background/70 px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-accent backdrop-blur dark:flex"><span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-accent" /> coherent</div>
                <span className="absolute bottom-3 left-4 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-faint">
                  <span className="dark:hidden">Fig. 1 — the author</span>
                  <span className="hidden dark:inline">|ψ⟩ — single-qubit state · live</span>
                </span>
              </div>
              <dl className="space-y-3 p-5 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="meta-label pt-0.5">Status</dt>
                  <dd className="text-right text-ink-secondary">B.Tech CSE, 2024 — 2028</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="meta-label pt-0.5">Institute</dt>
                  <dd className="text-right text-ink-secondary">NIT Durgapur</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="meta-label pt-0.5">Location</dt>
                  <dd className="flex items-center gap-1 text-right text-ink-secondary">
                    <MapPin className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
                    {profile.location}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="meta-label pt-0.5">Open to</dt>
                  <dd className="text-right text-ink-secondary">Research internships &amp; collaboration</dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ────────────────────────── Current focus ───────────────────────── */}
      <section {...sectionProps("focus")} aria-label="Current focus" className="border-b border-line bg-raised/50 dark:bg-surface/40">
        <div className="container-wide py-8">
          <Reveal>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <p className="section-label shrink-0 lg:pr-8">Currently working on</p>
              <ul className="grid flex-1 gap-x-8 gap-y-2 sm:grid-cols-2">
                {profile.currentFocus.map((item) => (
                  <li key={item} className="flex items-baseline gap-2.5 text-sm text-ink-secondary">
                    <span aria-hidden="true" className="text-accent">
                      <span className="dark:hidden">—</span>
                      <span className="hidden font-mono dark:inline">▹</span>
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ──────────────────────── Featured projects ─────────────────────── */}
      <section {...sectionProps("projects")} className="container-wide w-full py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            number="01"
            eyebrow="Selected work"
            title="Featured projects"
            description="Simulators, protocol implementations, and scientific software — each with a full technical case study."
          />
        </Reveal>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredProjects.map((project, i) => (
            <Reveal key={project.slug} delay={i * 90} className="h-full">
              <ProjectCard project={project} index={i} />
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <div className="mt-8">
            <Link href="/projects" className="link-inline text-sm font-medium">
              All projects →
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ──────────────────────── Research interests ────────────────────── */}
      <section {...sectionProps("research")} className="border-t border-line bg-raised/50 dark:bg-transparent">
        <div className="container-wide py-16 sm:py-20">
          <Reveal>
            <SectionHeading
              number="02"
              eyebrow="Research"
              title="Areas of inquiry"
              description="The questions I keep returning to — each one backed by projects and study, not just curiosity."
            />
          </Reveal>
          <div className="grid gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {researchAreas.slice(0, 6).map((area, i) => (
              <Reveal key={area.id} delay={i * 70} className="h-full">
                <Link
                  href={`/research#${area.id}`}
                  className="group flex h-full flex-col bg-surface p-6 transition-colors hover:bg-raised dark:hover:bg-raised"
                >
                  <span className="font-mono text-xs text-ink-faint dark:text-accent-2" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-ink group-hover:text-accent">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-sm italic leading-relaxed text-ink-faint dark:not-italic dark:font-mono dark:text-[0.8125rem]">
                    “{area.question}”
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────── Latest writing ─────────────────────── */}
      <section {...sectionProps("writing")} className="container-wide w-full border-t border-line py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            number="03"
            eyebrow="Writing"
            title="Notes & articles"
            description="Technical explanations written to be understood — quantum protocols, simulation internals, and cryptography."
          />
        </Reveal>
        <div className="divide-y divide-line border-y border-line">
          {writingPosts.slice(0, 3).map((post, i) => (
            <Reveal key={post.slug} delay={i * 80}>
              <article>
                <Link
                  href={`/writing/${post.slug}`}
                  className="group grid gap-2 py-6 transition-colors sm:grid-cols-[9rem_1fr] sm:gap-8"
                >
                  <time dateTime={post.date} className="meta-label pt-1">
                    {formatDate(post.date)}
                  </time>
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-tight text-ink group-hover:text-accent">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-secondary">{post.description}</p>
                    <p className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">
                      {post.readingTime} · {post.tags.join(" · ")}
                    </p>
                  </div>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <div className="mt-8">
            <Link href="/writing" className="link-inline text-sm font-medium">
              All writing →
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ─────────────────────────── Contact band ───────────────────────── */}
      <section {...sectionProps("contact")} className="border-t border-line">
        <div className="container-page py-16 text-center sm:py-20">
          <Reveal>
            <p className="section-label">Contact</p>
            <h2 className="mx-auto mt-3 max-w-xl font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Open to research internships, collaboration, and interesting problems.
            </h2>
            <p className="mx-auto mt-4 max-w-md text-ink-secondary">
              If you work on quantum information, cryptography, or scientific software — I&apos;d like to hear from you.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href={`mailto:${profile.email}`} className="btn-primary">
                {profile.email}
              </a>
              <Link href="/contact" className="btn-secondary">
                Contact page
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
      </div>
    </>
  );
}
