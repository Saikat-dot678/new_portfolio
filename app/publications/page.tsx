import Link from "next/link";
import { FlaskConical, FileText } from "lucide-react";
import { getPageContent, getPageMetadata, getPublications, getResearchAreas } from "@/lib/content/public-site";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";

export const generateMetadata = () => getPageMetadata("publications");

const typeLabels: Record<string, string> = {
  paper: "Paper",
  preprint: "Preprint",
  poster: "Poster",
  "technical-report": "Technical report",
  "research-note": "Research note",
  presentation: "Presentation",
  workshop: "Workshop",
};

export default async function PublicationsPage() {
  const [publications, researchAreas, page] = await Promise.all([getPublications(), getResearchAreas(), getPageContent("publications")]);
  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow || "Publications"}
        title={page?.title || "Research output"}
        description={page?.description || "Papers, preprints, posters, reports, and verifiable research output."}
      />

      <div className="container-page py-14 sm:py-16">
        {publications.length > 0 ? (
          <ol className="space-y-6">
            {publications.map((pub) => (
              <Reveal key={pub.title} as="li">
                <article className="panel p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="section-label">{typeLabels[pub.type]}</span>
                    <span className="meta-label">{pub.venue} · {pub.year}</span>
                  </div>
                  <h2 className="mt-3 font-display text-lg font-semibold tracking-tight text-ink">{pub.title}</h2>
                  <p className="mt-1 text-sm text-ink-secondary">{pub.authors.join(", ")}</p>
                  {pub.abstract && <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{pub.abstract}</p>}
                  <div className="mt-4 flex flex-wrap gap-4 text-sm">
                    {pub.doi && (
                      <a href={`https://doi.org/${pub.doi}`} className="link-inline" target="_blank" rel="noopener noreferrer">
                        DOI: {pub.doi}
                      </a>
                    )}
                    {pub.arxiv && (
                      <a href={`https://arxiv.org/abs/${pub.arxiv}`} className="link-inline" target="_blank" rel="noopener noreferrer">
                        arXiv: {pub.arxiv}
                      </a>
                    )}
                    {pub.links?.map((link) => (
                      <a key={link.href} href={link.href} className="link-inline" target="_blank" rel="noopener noreferrer">
                        {link.label}
                      </a>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </ol>
        ) : (
          /* Professional empty state — honest about the current stage */
          <Reveal>
            <div className="panel relative overflow-hidden p-8 text-center sm:p-12">
              <div aria-hidden="true" className="lab-grid pointer-events-none absolute inset-0 hidden dark:block" />
              <div className="relative">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-raised">
                  <FlaskConical className="h-5 w-5 text-accent" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink">
                  No formal publications yet — by design, not omission
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-[1.8] text-ink-secondary">
                  I&apos;m an early-stage undergraduate (2024–2028), and this section will only ever list real,
                  verifiable output. In the meantime, the work moving toward publishable form is documented
                  below, and technical writing lives in{" "}
                  <Link href="/writing" className="link-inline">
                    Writing &amp; Notes
                  </Link>
                  .
                </p>
              </div>
            </div>
          </Reveal>
        )}

        {/* Research in progress */}
        <section className="mt-16" aria-labelledby="in-progress">
          <Reveal>
            <SectionHeading
              number="01"
              eyebrow="Pipeline"
              title="Research in progress"
              description="Work currently being developed toward publishable output."
            />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2">
            {researchAreas.filter((item) => item.status !== "foundational").slice(0, 4).map((item, i) => (
              <Reveal key={item.title} delay={i * 80} className="h-full">
                <article className="panel h-full p-6">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span className="section-label">{item.status}</span>
                  </div>
                  <h3 id={i === 0 ? "in-progress" : undefined} className="mt-3 font-display text-base font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Future profile links */}
        <Reveal>
          <p className="mt-12 text-center text-xs text-ink-faint">
            Google Scholar, ORCID, and Semantic Scholar profiles will be linked here once created —
            see <code className="font-mono">data/profile.ts</code>.
          </p>
        </Reveal>
      </div>
    </>
  );
}
