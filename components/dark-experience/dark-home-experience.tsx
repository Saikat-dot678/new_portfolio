import Link from "next/link";
import { Source_Serif_4 } from "next/font/google";
import { ArrowDown, ArrowUpRight, ArrowDownRight } from "lucide-react";
import type { Project, ResearchArea } from "@/data/types";
import type { PublicProfile, PublicWriting } from "@/lib/content/public-site";
import type { SettingsData } from "@/lib/content/schemas";
import { formatDate } from "@/lib/format";
import { ResearchConstellation } from "@/components/visuals/research-constellation";
import { KnotGallery } from "./knot-gallery";
import { DarkProjectIndex } from "./dark-project-index";

const italic = Source_Serif_4({
  variable: "--folio-italic",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  preload: false,
});

interface DarkHomeExperienceProps {
  profile: PublicProfile;
  projects: Project[];
  researchAreas: (ResearchArea & { relatedProjectSlugs: string[] })[];
  writingPosts: PublicWriting[];
  settings: SettingsData;
}

export function DarkHomeExperience({ profile, projects, researchAreas, writingPosts, settings }: DarkHomeExperienceProps) {
  const featured = projects.filter((project) => project.featured);
  const config = new Map(settings.homeSections.map((item, index) => [item.label, { visible: item.value.toLowerCase() !== "no", order: index }]));
  const sectionProps = (id: string) => ({ hidden: config.get(id)?.visible === false, style: { order: config.get(id)?.order ?? 99 } });
  const [first, ...rest] = profile.name.trim().split(/\s+/);

  return (
    <div className={`folio hidden flex-col dark:flex ${italic.variable}`}>
      <section {...sectionProps("hero")} className="cover">
        <div className="folio-width cover-layout">
          <div className="cover-copy">
            <p className="folio-label cover-status">{profile.availability || profile.role}</p>
            <h1>{first}{rest.length > 0 && <> <em>{rest.join(" ")}</em></>}</h1>
            <p className="cover-deck">{profile.headline}</p>
            <div className="cover-actions">
              <Link href={profile.ctaPrimaryHref || "/projects"} className="folio-action">
                {profile.ctaPrimaryLabel || "View projects"}<ArrowUpRight size={19} />
              </Link>
              <Link href={profile.ctaSecondaryHref || "/contact"} className="folio-link">
                {profile.ctaSecondaryLabel || "Get in touch"}<ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
          <KnotGallery />
        </div>
        <div className="folio-width cover-foot folio-label">
          <span>{profile.role}</span>
          <span>{profile.location}</span>
          {!sectionProps("projects").hidden && <a href="#selected-work">Selected work <ArrowDown size={15} /></a>}
        </div>
      </section>

      <section {...sectionProps("focus")} className="folio-width folio-focus">
        <div>
          <h2 className="folio-label">Current focus</h2>
          <Link className="folio-link" href="/about">About me <ArrowUpRight size={16} /></Link>
        </div>
        <div>
          <p>{profile.intro}</p>
          <ul>{profile.currentFocus.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section {...sectionProps("projects")} id="selected-work" className="folio-width folio-section">
        <SectionTitle title="Selected" italic="work" href="/projects" link="All projects" />
        <DarkProjectIndex featured projects={featured.length ? featured : projects.slice(0,3)} />
      </section>

      <section {...sectionProps("research")} className="folio-width folio-section">
        <SectionTitle title="Research" italic="interests" href="/research" link="All research" />
        <ResearchConstellation areas={researchAreas} projects={projects} />
      </section>

      <section {...sectionProps("writing")} className="folio-width folio-section">
        <SectionTitle title="Field" italic="notes" href="/writing" link="All writing" />
        {writingPosts.slice(0,4).map((post) => (
          <Link key={post.slug} className="folio-note" href={`/writing/${post.slug}`}>
            <time className="folio-label" dateTime={post.date}>{formatDate(post.date)}</time>
            <h3>{post.title}</h3>
            <span className="folio-label">{post.readingTime} read</span>
            <ArrowUpRight />
          </Link>
        ))}
      </section>

      <section {...sectionProps("contact")} className="folio-width folio-section folio-invite">
        <p className="folio-label">{profile.openTo || "Contact"}</p>
        <h2><Link href="/contact">Get in <em>touch</em> <ArrowDownRight /></Link></h2>
        <a href={`mailto:${profile.email}`} className="folio-link">{profile.email}<ArrowUpRight size={18} /></a>
      </section>
    </div>
  );
}

function SectionTitle({ title, italic, href, link }: { title: string; italic: string; href: string; link: string }) {
  return (
    <header className="folio-heading">
      <h2>{title} <em>{italic}</em></h2>
      <Link href={href} className="folio-link">{link}<ArrowUpRight size={17} /></Link>
    </header>
  );
}
