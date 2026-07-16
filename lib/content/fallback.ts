/**
 * Fallback content: maps the bundled seed files (data/*.ts) into the new
 * document shapes. Used in two places:
 *  1. `npm run db:seed` — initial database population.
 *  2. The public site when MongoDB is unreachable, so the portfolio never
 *     renders empty because the database is down.
 */
import { profile } from "@/data/profile";
import { aboutContent } from "@/data/about";
import { education } from "@/data/education";
import { researchAreas } from "@/data/research";
import { projects } from "@/data/projects";
import { experience } from "@/data/experience";
import { publications, inProgressResearch } from "@/data/publications";
import { skillCategories } from "@/data/skills";
import { achievements } from "@/data/achievements";
import { writingPosts } from "@/data/writing";
import { blocksToMarkdown } from "./blocks-to-markdown";
import type {
  AboutData,
  AchievementDoc,
  BaseDoc,
  EducationDoc,
  ExperienceDoc,
  NavigationDoc,
  PageDoc,
  ProfileData,
  ProjectDoc,
  PublicationDoc,
  ResearchDoc,
  SettingsData,
  SkillCategoryDoc,
  SocialLinkDoc,
  WritingDoc,
} from "./schemas";

function base(order: number, seedKey: string): BaseDoc {
  const now = "2026-07-16T00:00:00.000Z";
  return { mid: `seed-${seedKey}`, status: "published", order, createdAt: now, updatedAt: now };
}

export const fallbackProfile: ProfileData = {
  name: profile.name,
  role: profile.role,
  headline: profile.headline,
  intro: profile.intro,
  currentFocus: profile.currentFocus,
  location: profile.location,
  institution: "NIT Durgapur",
  degree: "B.Tech CSE",
  gradPeriod: "2024 — 2028",
  email: profile.email,
  cvPath: "",
  imagePath: "",
  availability: "Open to research internships & collaboration",
  openTo: "Research internships & collaboration",
  ctaPrimaryLabel: "View projects",
  ctaPrimaryHref: "/projects",
  ctaSecondaryLabel: "Get in touch",
  ctaSecondaryHref: "/contact",
};

export const fallbackAbout: AboutData = {
  background: aboutContent.background,
  motivation: aboutContent.motivation,
  goals: aboutContent.goals,
  currentlyStudying: aboutContent.currentlyStudying,
};

export const fallbackSettings: SettingsData = {
  siteUrl: profile.siteUrl,
  siteTitle: `${profile.name} — Quantum Computing & Cryptography`,
  siteDescription: profile.headline,
  keywords: profile.keywords,
  ogImagePath: "",
  allowIndexing: true,
  contactIntro: "Email is the most reliable channel — I read everything and reply to anything substantive.",
  collaborationMessage:
    "Working on quantum information, QKD, or applied cryptography? I'm glad to contribute simulation and software work to research projects — including as a junior collaborator learning the field properly.",
  internshipMessage:
    "I'm actively seeking research internships and assistant positions (summer 2027 and onwards) in quantum computing, cryptography, or scientific software engineering.",
  responseNote: "Response time is usually within a couple of days during the semester.",
  footerNoteLight: "Set in Source Serif, Inter & JetBrains Mono",
  footerNoteDark: "ψ = α|0⟩ + β|1⟩ · system nominal",
  homeSections: [
    { label: "hero", value: "yes" },
    { label: "focus", value: "yes" },
    { label: "projects", value: "yes" },
    { label: "research", value: "yes" },
    { label: "writing", value: "yes" },
    { label: "contact", value: "yes" },
  ],
};

export const fallbackResearch: ResearchDoc[] = researchAreas.map((area, i) => ({
  ...base(i, `research-${area.id}`),
  title: area.title,
  slug: area.id,
  question: area.question,
  description: area.description,
  topics: area.topics,
  stage: area.status,
  relatedProjectSlugs:
    {
      "quantum-computing": ["quantum-circuit-composer"],
      qkd: ["bb84-qkd-simulator"],
      pqc: [],
      "network-security": ["volunteer-attendance-system"],
      "scientific-simulation": ["radar-simulation-platform", "audio-direction-of-arrival", "room-digital-twin"],
    }[area.id] ?? [],
  featured: i < 3,
}));

export const fallbackEducation: EducationDoc[] = education.map((e, i) => ({
  ...base(i, `education-${i}`),
  institution: e.institution,
  degree: e.degree,
  field: e.field,
  period: e.period,
  location: e.location,
  statusText: e.status,
  grade: "",
  description: e.description,
  coursework: e.coursework,
  academicInterests: e.academicInterests,
  highlights: e.highlights,
  logoPath: "",
}));

export const fallbackExperience: ExperienceDoc[] = experience.map((e, i) => ({
  ...base(i, `experience-${i}`),
  role: e.role,
  organization: e.organization,
  type: e.type,
  period: e.period,
  location: e.location ?? "",
  summary: e.summary,
  highlights: e.highlights,
  technologies: [],
  links: [],
  logoPath: "",
  currentRole: i === 0,
  placeholder: e.placeholder ?? false,
}));

export const fallbackProjects: ProjectDoc[] = projects.map((p, i) => ({
  ...base(i, `project-${p.slug}`),
  title: p.title,
  slug: p.slug,
  tagline: p.tagline,
  summary: p.summary,
  category: p.category,
  projectStatus: p.status,
  period: p.period,
  featured: p.featured,
  technologies: p.technologies,
  tags: [],
  problem: p.problem,
  motivation: p.motivation,
  architecture: p.architecture,
  features: p.features,
  challenges: p.challenges,
  results: p.results,
  limitations: p.limitations ?? [],
  futureWork: p.futureWork ?? [],
  links: p.links.map((l) => ({ label: l.label, href: l.href, kind: l.kind })),
  collaborators: p.collaborators ?? [],
  diagram: p.diagram ?? "",
  metrics: p.metrics ?? [],
  coverImage: "",
  gallery: [],
  videoPath: "",
  modelPath: "",
  seoTitle: "",
  seoDescription: "",
}));

export const fallbackPublications: PublicationDoc[] = publications.map((p, i) => ({
  ...base(i, `publication-${i}`),
  title: p.title,
  slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  authors: p.authors,
  type: p.type,
  venue: p.venue,
  year: p.year,
  abstract: p.abstract ?? "",
  citation: "",
  doi: p.doi ?? "",
  arxiv: p.arxiv ?? "",
  pdfPath: "",
  codeUrl: "",
  datasetUrl: "",
  presentationUrl: "",
  featured: false,
}));

export const fallbackInProgress = inProgressResearch;

export const fallbackWriting: WritingDoc[] = writingPosts.map((post, i) => ({
  ...base(i, `writing-${post.slug}`),
  title: post.title,
  slug: post.slug,
  description: post.description,
  date: post.date,
  updated: "",
  readingTime: post.readingTime,
  category: "",
  tags: post.tags,
  coverImage: "",
  body: blocksToMarkdown(post.blocks),
  relatedProjectSlugs: [],
  seoTitle: "",
  seoDescription: "",
}));

export const fallbackSkills: SkillCategoryDoc[] = skillCategories.map((c, i) => ({
  ...base(i, `skills-${i}`),
  title: c.title,
  note: c.note,
  skills: c.skills.map((s) => ({ label: s.name, value: s.detail ?? "" })),
  featured: i < 2,
}));

export const fallbackAchievements: AchievementDoc[] = achievements.map((a, i) => ({
  ...base(i, `achievement-${i}`),
  title: a.title,
  organization: a.organization,
  kind: a.kind,
  date: a.date ?? "",
  description: a.description,
  certificatePath: "",
  verificationUrl: "",
  imagePath: "",
  featured: false,
  placeholder: a.placeholder ?? false,
}));

export const fallbackNavigation: NavigationDoc[] = [
  { label: "About", href: "/about" },
  { label: "Research", href: "/research" },
  { label: "Projects", href: "/projects" },
  { label: "Experience", href: "/experience" },
  { label: "Publications", href: "/publications" },
  { label: "Writing", href: "/writing" },
  { label: "Contact", href: "/contact" },
].map((n, i) => ({
  ...base(i, `nav-${n.href}`),
  label: n.label,
  href: n.href,
  external: false,
  showDesktop: true,
  showMobile: true,
}));

export const fallbackSocialLinks: SocialLinkDoc[] = profile.links.map((l, i) => ({
  ...base(i, `social-${l.icon}`),
  label: l.label,
  href: l.href,
  icon: l.icon,
  placeholder: l.placeholder ?? false,
}));

const pageSeeds = [
  { slug: "home", title: "Quantum computing & cryptography", eyebrow: "Portfolio", description: profile.headline },
  { slug: "about", title: "Background, motivation & direction", eyebrow: "About", description: "Who I am, why quantum information and cryptography, and where this is heading." },
  { slug: "research", title: "Research interests", eyebrow: "Research", description: "Genuine lines of inquiry, each grounded in a guiding question, current work, and related projects." },
  { slug: "projects", title: "Technical case studies", eyebrow: "Projects", description: "Projects documented as reports: problem, architecture, challenges, results, and limitations." },
  { slug: "experience", title: "Work & involvement", eyebrow: "Experience", description: "Research, engineering, open-source, and community work." },
  { slug: "publications", title: "Research output", eyebrow: "Publications", description: "Papers, preprints, posters, reports, and verifiable research output." },
  { slug: "writing", title: "Articles & notes", eyebrow: "Writing", description: "Explanations of quantum protocols, simulator internals, cryptography, and scientific software." },
  { slug: "contact", title: "Get in touch", eyebrow: "Contact", description: fallbackSettings.contactIntro },
];

export const fallbackPages: PageDoc[] = pageSeeds.map((page, index) => ({
  ...base(index, `page-${page.slug}`), ...page,
  seoTitle: page.title,
  metaDescription: page.description,
  keywords: [],
  ogTitle: page.title,
  ogDescription: page.description,
  ogImagePath: "",
  canonicalUrl: "",
  allowIndexing: true,
  content: [],
}));

/** Everything keyed by registry type, for seed/export/fallback loops. */
export const fallbackCollections = {
  pages: fallbackPages,
  research: fallbackResearch,
  education: fallbackEducation,
  experience: fallbackExperience,
  projects: fallbackProjects,
  publications: fallbackPublications,
  writing: fallbackWriting,
  skills: fallbackSkills,
  achievements: fallbackAchievements,
  navigation: fallbackNavigation,
  "social-links": fallbackSocialLinks,
  assets: [] as never[],
} as const;

export const fallbackSingletons = {
  profile: fallbackProfile,
  about: fallbackAbout,
  settings: fallbackSettings,
} as const;
