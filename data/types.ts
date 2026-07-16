/**
 * Shared content types for the portfolio.
 *
 * Every piece of personal content on the site is defined in the files of this
 * `data/` directory using these types. Edit the data files — not the UI
 * components — to update the site.
 */

export type IconName =
  | "github"
  | "linkedin"
  | "email"
  | "cv"
  | "scholar"
  | "orcid"
  | "twitter"
  | "website";

export interface SocialLink {
  label: string;
  href: string;
  icon: IconName;
  /** Marked true while the URL is a placeholder that still needs replacing. */
  placeholder?: boolean;
}

export interface Profile {
  name: string;
  /** Short identity line shown under the name, e.g. "CSE Undergraduate · NIT Durgapur". */
  role: string;
  /** One-sentence positioning statement used in hero and metadata. */
  headline: string;
  /** Longer introduction paragraph for the home page. */
  intro: string;
  /** What is being worked on right now — shown as a "current work" strip. */
  currentFocus: string[];
  location: string;
  email: string;
  /** Absolute production URL — update after deploying. */
  siteUrl: string;
  links: SocialLink[];
  /** Keywords woven into metadata for discoverability. */
  keywords: string[];
}

export type ProjectCategory =
  | "research"
  | "software"
  | "simulation"
  | "open-source"
  | "coursework"
  | "hardware";

export type ProjectStatus = "active" | "completed" | "in-progress" | "archived" | "planned";

export interface ProjectLink {
  label: string;
  href: string;
  kind: "github" | "demo" | "docs" | "writeup";
  placeholder?: boolean;
}

/** Which generated SVG schematic to render on the project page. */
export type ProjectDiagram = "circuit" | "qkd" | "radar" | "audio" | "room" | "attendance" | "network";

export interface Project {
  slug: string;
  title: string;
  /** One line under the title. */
  tagline: string;
  /** 2–3 sentence summary used on cards and list pages. */
  summary: string;
  category: ProjectCategory;
  status: ProjectStatus;
  /** e.g. "2025 — present" */
  period: string;
  featured: boolean;
  technologies: string[];
  /** The research/engineering problem the project addresses. */
  problem: string;
  motivation: string;
  /** Architecture description paragraphs. */
  architecture: string[];
  features: string[];
  challenges: string[];
  results: string[];
  limitations?: string[];
  futureWork?: string[];
  links: ProjectLink[];
  collaborators?: string[];
  diagram?: ProjectDiagram;
  /** Optional metrics shown as instrument readouts in dark mode. */
  metrics?: { label: string; value: string }[];
}

export type ExperienceType =
  | "research"
  | "internship"
  | "open-source"
  | "community"
  | "leadership";

export interface ExperienceItem {
  role: string;
  organization: string;
  type: ExperienceType;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
  /** True while the entry is illustrative and awaiting real details. */
  placeholder?: boolean;
}

export interface EducationItem {
  degree: string;
  field: string;
  institution: string;
  period: string;
  location: string;
  status: string;
  description: string;
  coursework: string[];
  academicInterests: string[];
  highlights: string[];
}

export type ResearchStatus = "active" | "exploring" | "foundational";

export interface ResearchArea {
  id: string;
  title: string;
  /** The guiding question that motivates this area. */
  question: string;
  description: string;
  topics: string[];
  status: ResearchStatus;
}

export type PublicationType =
  | "paper"
  | "preprint"
  | "poster"
  | "technical-report"
  | "research-note"
  | "presentation"
  | "workshop";

export interface Publication {
  title: string;
  authors: string[];
  venue: string;
  year: string;
  type: PublicationType;
  abstract?: string;
  links?: { label: string; href: string }[];
  doi?: string;
  arxiv?: string;
}

export interface SkillCategory {
  title: string;
  /** One line of context — what this category is used for. */
  note: string;
  skills: { name: string; detail?: string }[];
}

export type AchievementKind =
  | "program"
  | "community"
  | "competition"
  | "certification"
  | "scholarship";

export interface Achievement {
  title: string;
  organization: string;
  date?: string;
  description: string;
  kind: AchievementKind;
  /** True while the entry is an illustrative template awaiting verification. */
  placeholder?: boolean;
}

/* ----------------------------- Writing / notes ---------------------------- */

export type ContentBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "code"; lang: string; code: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "aside"; title: string; text: string };

export interface WritingPost {
  slug: string;
  title: string;
  description: string;
  /** ISO date, e.g. "2026-05-10". */
  date: string;
  readingTime: string;
  tags: string[];
  blocks: ContentBlock[];
}
