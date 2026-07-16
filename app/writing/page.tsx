import Link from "next/link";
import { getPageContent, getPageMetadata, getWriting } from "@/lib/content/public-site";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { formatDate } from "@/lib/format";

export const generateMetadata = () => getPageMetadata("writing");

export default async function WritingPage() {
  const [writingPosts, page] = await Promise.all([getWriting(), getPageContent("writing")]);
  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow || "Writing"}
        zone="writing"
        index="03"
        title={page?.title || "Articles & notes"}
        description={page?.description || "Technical explanations of protocols, simulation, security, and scientific software."}
      />
      <div className="container-page py-14 sm:py-16">
        <div className="divide-y divide-line border-y border-line">
          {writingPosts.map((post, i) => (
            <Reveal key={post.slug} delay={i * 70}>
              <article>
                <Link
                  href={`/writing/${post.slug}`}
                  className="group grid gap-2 py-8 sm:grid-cols-[9rem_1fr] sm:gap-8"
                >
                  <time dateTime={post.date} className="meta-label pt-1.5">
                    {formatDate(post.date)}
                  </time>
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
                      {post.title}
                    </h2>
                    <p className="mt-2 max-w-2xl leading-relaxed text-ink-secondary">{post.description}</p>
                    <p className="mt-3 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">
                      {post.readingTime} read · {post.tags.join(" · ")}
                    </p>
                  </div>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </>
  );
}
