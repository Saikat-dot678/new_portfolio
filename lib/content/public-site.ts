import "server-only";
import type { AboutData, AchievementDoc, EducationDoc, ExperienceDoc, NavigationDoc, PageDoc, ProfileData, ProjectDoc, PublicationDoc, ResearchDoc, SettingsData, SkillCategoryDoc, SocialLinkDoc, WritingDoc } from "./schemas";
import type { Metadata } from "next";
import { getPublicCollection, getPublicSingleton } from "./service";
import type { Achievement, EducationItem, ExperienceItem, Project, Publication, ResearchArea, SkillCategory, SocialLink } from "@/data/types";

export interface PublicProfile extends ProfileData { siteUrl: string; keywords: string[]; links: SocialLink[] }
export interface PublicWriting { slug: string; title: string; description: string; date: string; updated: string; readingTime: string; category: string; tags: string[]; body: string; coverImage: string; seoTitle: string; seoDescription: string }

export async function getSiteSettings() { return getPublicSingleton<SettingsData>("settings"); }

export async function getPublicProfile(): Promise<PublicProfile> {
  const [profile, settings, links] = await Promise.all([getPublicSingleton<ProfileData>("profile"), getSiteSettings(), getPublicCollection<SocialLinkDoc>("social-links")]);
  return { ...profile, siteUrl: settings.siteUrl, keywords: settings.keywords, links: links.map((item) => ({ label: item.label, href: item.href, icon: item.icon, placeholder: item.placeholder })) };
}

export async function getPublicNavigation() { return getPublicCollection<NavigationDoc>("navigation"); }
export async function getAboutContent() { return getPublicSingleton<AboutData>("about"); }

export async function getPageContent(slug: string) {
  return (await getPublicCollection<PageDoc>("pages")).find((page) => page.slug === slug) ?? null;
}

export async function getPageMetadata(slug: string): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPageContent(slug), getSiteSettings()]);
  if (!page) return {};
  const canonical = page.canonicalUrl || `${settings.siteUrl.replace(/\/$/, "")}${slug === "home" ? "" : `/${slug}`}`;
  return {
    title: page.seoTitle || page.title,
    description: page.metaDescription || page.description,
    keywords: page.keywords,
    alternates: { canonical },
    robots: { index: settings.allowIndexing && page.allowIndexing, follow: settings.allowIndexing && page.allowIndexing },
    openGraph: { title: page.ogTitle || page.seoTitle || page.title, description: page.ogDescription || page.metaDescription || page.description, url: canonical, images: page.ogImagePath ? [page.ogImagePath] : undefined },
  };
}

export async function getResearchAreas(): Promise<(ResearchArea & { relatedProjectSlugs: string[]; featured: boolean })[]> {
  return (await getPublicCollection<ResearchDoc>("research")).map((item) => ({ id: item.slug, title: item.title, question: item.question, description: item.description, topics: item.topics, status: item.stage, relatedProjectSlugs: item.relatedProjectSlugs, featured: item.featured }));
}

export async function getEducationEntries(): Promise<EducationItem[]> {
  return (await getPublicCollection<EducationDoc>("education")).map((item) => ({ degree: item.degree, field: item.field, institution: item.institution, period: item.period, location: item.location, status: item.statusText, description: item.description, coursework: item.coursework, academicInterests: item.academicInterests, highlights: item.highlights }));
}

export async function getExperienceEntries(): Promise<ExperienceItem[]> {
  return (await getPublicCollection<ExperienceDoc>("experience")).map((item) => ({ role: item.role, organization: item.organization, type: item.type, period: item.period, location: item.location, summary: item.summary, highlights: item.highlights, placeholder: item.placeholder }));
}

export async function getProjects(): Promise<Project[]> {
  return (await getPublicCollection<ProjectDoc>("projects")).map((item) => ({ slug: item.slug, title: item.title, tagline: item.tagline, summary: item.summary, category: item.category, status: item.projectStatus, period: item.period, featured: item.featured, technologies: item.technologies, problem: item.problem, motivation: item.motivation, architecture: item.architecture, features: item.features, challenges: item.challenges, results: item.results, limitations: item.limitations, futureWork: item.futureWork, links: item.links.map((link) => ({ ...link, kind: link.kind === "other" ? "docs" : link.kind })), collaborators: item.collaborators, diagram: item.diagram || undefined, metrics: item.metrics }));
}

export async function getProject(slug: string) { return (await getProjects()).find((item) => item.slug === slug) ?? null; }

export async function getPublications(): Promise<Publication[]> {
  return (await getPublicCollection<PublicationDoc>("publications")).map((item) => ({ title: item.title, authors: item.authors, venue: item.venue, year: item.year, type: item.type, abstract: item.abstract, doi: item.doi, arxiv: item.arxiv, links: [{ label: "PDF", href: item.pdfPath }, { label: "Code", href: item.codeUrl }, { label: "Dataset", href: item.datasetUrl }, { label: "Presentation", href: item.presentationUrl }].filter((link) => Boolean(link.href)) }));
}

export async function getWriting(): Promise<PublicWriting[]> {
  return (await getPublicCollection<WritingDoc>("writing")).map((item) => ({ slug: item.slug, title: item.title, description: item.description, date: item.date, updated: item.updated, readingTime: item.readingTime, category: item.category, tags: item.tags, body: item.body, coverImage: item.coverImage, seoTitle: item.seoTitle, seoDescription: item.seoDescription }));
}

export async function getWritingPost(slug: string) { return (await getWriting()).find((item) => item.slug === slug) ?? null; }

export async function getSkillCategories(): Promise<SkillCategory[]> {
  return (await getPublicCollection<SkillCategoryDoc>("skills")).map((item) => ({ title: item.title, note: item.note, skills: item.skills.map((skill) => ({ name: skill.label, detail: skill.value })) }));
}

export async function getAchievements(): Promise<Achievement[]> {
  return (await getPublicCollection<AchievementDoc>("achievements")).map((item) => ({ title: item.title, organization: item.organization, date: item.date, description: item.description, kind: item.kind, placeholder: item.placeholder }));
}
