import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getAboutContent, getAchievements, getEducationEntries, getPageContent, getPageMetadata, getSkillCategories } from "@/lib/content/public-site";
import { PageHeader } from "@/components/page-header";
import { SectionHeading } from "@/components/section-heading";
import { Reveal } from "@/components/reveal";
import { PlaceholderNote } from "@/components/placeholder-note";

export const generateMetadata = () => getPageMetadata("about");

export default async function AboutPage() {
  const [aboutContent, education, skillCategories, achievements, page] = await Promise.all([getAboutContent(), getEducationEntries(), getSkillCategories(), getAchievements(), getPageContent("about")]);
  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow || "About"}
        zone="hero"
        title={page?.title || "Background, motivation & direction"}
        description={page?.description || "Who I am, why quantum information and cryptography, and where this is heading."}
      />

      <div className="container-page py-14 sm:py-16">
        {/* Narrative */}
        <div className="grid gap-12 lg:grid-cols-[1fr_18rem]">
          <div className="space-y-12">
            <Reveal>
              <section aria-labelledby="about-background">
                <h2 id="about-background" className="section-label mb-4">Background</h2>
                <div className="space-y-4 text-[1.0313rem] leading-[1.85] text-ink-secondary">
                  {aboutContent.background.map((p, i) => (
                    <p key={i} className={i === 0 ? "first-letter:font-display first-letter:text-4xl first-letter:font-semibold first-letter:text-accent first-letter:float-left first-letter:mr-2 first-letter:leading-[0.85] dark:first-letter:float-none dark:first-letter:m-0 dark:first-letter:text-[length:inherit] dark:first-letter:font-sans dark:first-letter:font-normal dark:first-letter:text-ink-secondary" : ""}>
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            </Reveal>

            <Reveal>
              <section aria-labelledby="about-motivation">
                <h2 id="about-motivation" className="section-label mb-4">Why this field</h2>
                <div className="space-y-4 leading-[1.85] text-ink-secondary">
                  {aboutContent.motivation.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            </Reveal>

            <Reveal>
              <section aria-labelledby="about-goals">
                <h2 id="about-goals" className="section-label mb-4">Where this is heading</h2>
                <div className="space-y-4 leading-[1.85] text-ink-secondary">
                  {aboutContent.goals.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            </Reveal>
          </div>

          {/* Sidebar: currently studying */}
          <Reveal delay={120}>
            <aside className="panel h-fit p-6 lg:sticky lg:top-24" aria-labelledby="about-studying">
              <h2 id="about-studying" className="mb-4 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-accent">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Currently studying
              </h2>
              <ul className="space-y-3">
                {aboutContent.currentlyStudying.map((item) => (
                  <li key={item} className="flex items-baseline gap-2.5 text-sm leading-relaxed text-ink-secondary">
                    <span aria-hidden="true" className="text-accent">·</span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-line pt-5">
                <Link href="/research" className="link-inline text-sm">
                  Research interests →
                </Link>
              </div>
            </aside>
          </Reveal>
        </div>

        {/* Education */}
        <section className="mt-20" aria-labelledby="education-heading">
          <Reveal>
            <SectionHeading
              number="01"
              eyebrow="Education"
              title="Academic record"
            />
          </Reveal>
          {education.map((entry) => (
            <Reveal key={entry.institution}>
              <article className="panel p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h3 id="education-heading" className="font-display text-xl font-semibold tracking-tight text-ink">
                      {entry.degree}, {entry.field}
                    </h3>
                    <p className="mt-1 text-ink-secondary">{entry.institution}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm text-accent">{entry.period}</p>
                    <p className="meta-label mt-1">{entry.status}</p>
                  </div>
                </div>
                <p className="mt-4 max-w-2xl leading-relaxed text-ink-secondary">{entry.description}</p>
                <div className="mt-6 grid gap-8 sm:grid-cols-2">
                  <div>
                    <h4 className="meta-label mb-3">Coursework</h4>
                    <ul className="flex flex-wrap gap-1.5">
                      {entry.coursework.map((course) => (
                        <li
                          key={course}
                          className="rounded border border-line bg-raised px-2 py-1 font-mono text-[0.6875rem] text-ink-secondary"
                        >
                          {course}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="meta-label mb-3">Academic interests</h4>
                    <ul className="space-y-1.5 text-sm text-ink-secondary">
                      {entry.academicInterests.map((interest) => (
                        <li key={interest} className="flex items-baseline gap-2">
                          <span aria-hidden="true" className="text-accent">·</span>
                          {interest}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-6 border-t border-line pt-5">
                  <h4 className="meta-label mb-3">Highlights</h4>
                  <ul className="space-y-1.5 text-sm text-ink-secondary">
                    {entry.highlights.map((h) => (
                      <li key={h} className="flex items-baseline gap-2">
                        <span aria-hidden="true" className="text-accent">—</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </section>

        {/* Skills */}
        <section className="mt-20" aria-labelledby="skills-title">
          <Reveal>
            <SectionHeading
              number="02"
              eyebrow="Skills"
              title="What I work with"
              description="Grouped by what the tools are actually for — depth over logo walls."
            />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {skillCategories.map((category, i) => (
              <Reveal key={category.title} delay={i * 60} className="h-full">
                <div className="panel h-full p-6">
                  <h3 id={i === 0 ? "skills-title" : undefined} className="font-display text-base font-semibold text-ink">
                    {category.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-faint">{category.note}</p>
                  <ul className="mt-4 space-y-2.5">
                    {category.skills.map((skill) => (
                      <li key={skill.name} className="text-sm">
                        <span className="font-medium text-ink">{skill.name}</span>
                        {skill.detail && <span className="text-ink-faint"> — {skill.detail}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Achievements */}
        <section className="mt-20" aria-labelledby="achievements-title">
          <Reveal>
            <SectionHeading
              number="03"
              eyebrow="Activities"
              title="Achievements & involvement"
              description="Entries below are editable templates — they are shown transparently as placeholders until verified items replace them."
            />
          </Reveal>
          <div className="space-y-4">
            {achievements.map((item, i) => (
              <Reveal key={item.title} delay={i * 60}>
                <article className="panel flex flex-col gap-2 p-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div>
                    <h3 id={i === 0 ? "achievements-title" : undefined} className="font-medium text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-secondary">{item.organization}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-faint">{item.description}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    {item.date && <span className="font-mono text-xs text-ink-faint">{item.date}</span>}
                    {item.placeholder && <PlaceholderNote file="data/achievements.ts" />}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
