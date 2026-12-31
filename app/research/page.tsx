import Link from "next/link";
import { getPageContent, getPageMetadata, getProjects, getResearchAreas } from "@/lib/content/public-site";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { ResearchConstellation } from "@/components/visuals/research-constellation";
import { cn } from "@/lib/utils";

export const generateMetadata = () => getPageMetadata("research");

const statusLabels = {
  active: "Active work",
  exploring: "Exploring",
  foundational: "Foundational",
} as const;

const statusStyles = {
  active: "border-accent/40 text-accent",
  exploring: "border-accent-2/40 text-accent-2",
  foundational: "border-line-strong text-ink-faint",
} as const;

export default async function ResearchPage() {
  const [projects, researchAreas, page] = await Promise.all([getProjects(), getResearchAreas(), getPageContent("research")]);
  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow || "Research"}
        zone="research"
        title={page?.title || "Research interests"}
        description={page?.description || "Genuine lines of inquiry grounded in questions, current work, and related projects."}
      />

      <div className="container-page py-14 sm:py-16">
        <Reveal delay={80}>
          <ResearchConstellation areas={researchAreas} projects={projects} />
        </Reveal>

        <div className="space-y-10 dark:mt-16">
          {researchAreas.map((area, i) => {
            const related = area.relatedProjectSlugs
              .map((slug) => projects.find((p) => p.slug === slug))
              .filter((p) => p !== undefined);
            return (
              <Reveal key={area.id}>
                <article
                  id={area.id}
                  className="scroll-mt-24 border-b border-line pb-10 last:border-b-0 dark:border-t dark:pt-8"
                  aria-labelledby={`${area.id}-title`}
                >
                  <div className="grid gap-6 lg:grid-cols-[3rem_1fr]">
                    <span aria-hidden="true" className="hidden pt-1 font-mono text-sm text-ink-faint lg:block dark:text-accent-2">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 id={`${area.id}-title`} className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                          {area.title}
                        </h2>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.1em]",
                            statusStyles[area.status],
                          )}
                        >
                          {statusLabels[area.status]}
                        </span>
                      </div>
                      <p className="mt-3 font-display text-lg italic text-ink-secondary dark:font-mono dark:text-sm dark:not-italic dark:text-accent">
                        “{area.question}”
                      </p>
                      <p className="mt-4 max-w-3xl leading-[1.8] text-ink-secondary">{area.description}</p>
                      <ul className="mt-5 flex flex-wrap gap-1.5">
                        {area.topics.map((topic) => (
                          <li
                            key={topic}
                            className="rounded border border-line bg-raised px-2 py-1 font-mono text-[0.6875rem] text-ink-secondary"
                          >
                            {topic}
                          </li>
                        ))}
                      </ul>
                      {related.length > 0 && (
                        <p className="mt-5 text-sm text-ink-faint">
                          Grounded in:{" "}
                          {related.map((p, j) => (
                            <span key={p.slug}>
                              {j > 0 && ", "}
                              <Link href={`/projects/${p.slug}`} className="link-inline">
                                {p.title}
                              </Link>
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <div className="panel mt-4 p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-ink">Looking for research opportunities</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
              I&apos;m seeking research internships and assistantships in quantum information, QKD, or applied
              cryptography, where simulation and software skills are useful from day one.
            </p>
            <Link href="/contact" className="link-inline mt-4 inline-block text-sm font-medium">
              Get in touch →
            </Link>
          </div>
        </Reveal>
      </div>
    </>
  );
}
