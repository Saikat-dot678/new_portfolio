import { getExperienceEntries, getPageContent, getPageMetadata } from "@/lib/content/public-site";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { PlaceholderNote } from "@/components/placeholder-note";
import { cn } from "@/lib/utils";

export const generateMetadata = () => getPageMetadata("experience");

const typeLabels = {
  research: "Research",
  internship: "Internship",
  "open-source": "Open source",
  community: "Community",
  leadership: "Leadership",
} as const;

export default async function ExperiencePage() {
  const [experience, page] = await Promise.all([getExperienceEntries(), getPageContent("experience")]);
  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow || "Experience"}
        zone="projects"
        title={page?.title || "Work & involvement"}
        description={page?.description || "Research, engineering, open-source, and community work."}
      />

      <div className="container-page py-14 sm:py-16">
        <ol className="relative space-y-10 border-l border-line pl-8 sm:pl-10">
          {experience.map((item, i) => (
            <Reveal key={`${item.role}-${item.organization}`} delay={i * 60} as="li">
              <article className={cn("relative", item.placeholder && "opacity-75")}>
                {/* Timeline node */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-[2.57rem] top-1.5 h-3 w-3 rounded-full border-2 sm:-left-[3.07rem]",
                    item.placeholder
                      ? "border-line-strong bg-background"
                      : "border-accent bg-background dark:bg-accent dark:shadow-[0_0_10px_rgba(63,214,238,0.6)]",
                  )}
                />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="section-label">{typeLabels[item.type]}</span>
                  <span className="meta-label">{item.period}</span>
                  {item.location && <span className="meta-label">· {item.location}</span>}
                  {item.placeholder && <PlaceholderNote file="data/experience.ts" />}
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-tight text-ink">{item.role}</h2>
                <p className="mt-0.5 text-ink-secondary">{item.organization}</p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">{item.summary}</p>
                <ul className="mt-4 max-w-2xl space-y-2">
                  {item.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-baseline gap-2.5 text-sm leading-relaxed text-ink-secondary">
                      <span aria-hidden="true" className="shrink-0 text-accent">▹</span>
                      {highlight}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </ol>
      </div>
    </>
  );
}
