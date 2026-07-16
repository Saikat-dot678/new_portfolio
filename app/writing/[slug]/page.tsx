import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublicProfile, getWriting, getWritingPost } from "@/lib/content/public-site";
import { MarkdownContent } from "@/components/markdown-content";
import { Reveal } from "@/components/reveal";
import { formatDate } from "@/lib/format";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getWriting()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [post, profile] = await Promise.all([getWritingPost(slug), getPublicProfile()]);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      authors: [profile.name],
    },
  };
}

export default async function WritingPostPage({ params }: PageProps) {
  const { slug } = await params;
  const [post, profile] = await Promise.all([getWritingPost(slug), getPublicProfile()]);
  if (!post) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { "@type": "Person", name: profile.name, url: profile.siteUrl },
    keywords: post.tags.join(", "),
    url: `${profile.siteUrl}/writing/${post.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <div className="relative border-b border-line">
        <div aria-hidden="true" className="lab-grid pointer-events-none absolute inset-0 hidden dark:block" />
        <div className="container-page relative py-12 sm:py-16">
          <Reveal>
            <Link
              href="/writing"
              className="inline-flex items-center gap-1.5 text-sm text-ink-faint transition-colors hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All writing
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <time dateTime={post.date} className="section-label">
                {formatDate(post.date)}
              </time>
              <span className="meta-label">{post.readingTime} read</span>
            </div>
            <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-secondary">{post.description}</p>
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded border border-line bg-raised px-2 py-1 font-mono text-[0.6875rem] text-ink-secondary"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      <article className="container-page max-w-3xl py-12 sm:py-16">
        <MarkdownContent markdown={post.body} />
        <footer className="mt-14 border-t border-line pt-8">
          <p className="text-sm text-ink-secondary">
            Written by {profile.name}. Questions or corrections?{" "}
            <a href={`mailto:${profile.email}`} className="link-inline">
              Email me
            </a>
            .
          </p>
        </footer>
      </article>
    </>
  );
}
