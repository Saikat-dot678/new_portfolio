import { z } from "zod";

/**
 * Zod schemas for every content type stored in MongoDB.
 * These validate data at every boundary: admin forms, server actions,
 * import, and seed. The database stores the parsed (stripped) result plus
 * server-managed base fields (`mid`, `status`, `order`, timestamps).
 */

export const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, digits and hyphens only");

/** Safe link target: relative path, http(s), or mailto. Blocks javascript: etc. */
export const safeHref = z
  .string()
  .min(1)
  .max(500)
  .regex(/^(https?:\/\/|mailto:|\/|#)/, "Must start with /, #, http(s):// or mailto:");

/** Asset reference: site-relative path or https URL. */
export const assetPath = z
  .string()
  .max(500)
  .regex(/^(\/|https:\/\/)/, "Must be a site-relative path (/…) or https URL")
  .or(z.literal(""));

const str = (max = 300) => z.string().max(max).default("");
const reqStr = (max = 300) => z.string().min(1, "Required").max(max);
const strArr = z.array(z.string().min(1).max(500)).default([]);
const pair = z.object({ label: z.string().min(1).max(120), value: z.string().max(300).default("") });

export const linkItem = z.object({
  label: z.string().min(1).max(120),
  href: safeHref,
  kind: z.enum(["github", "demo", "docs", "writeup", "other"]).default("other"),
});

/* ────────────────────────────── Singletons ─────────────────────────────── */

export const profileSchema = z.object({
  name: reqStr(120),
  role: str(160),
  headline: str(400),
  intro: str(2000),
  currentFocus: strArr,
  location: str(160),
  institution: str(200),
  degree: str(200),
  gradPeriod: str(60),
  email: z.string().email().max(200),
  cvPath: assetPath.default(""),
  imagePath: assetPath.default(""),
  availability: str(200),
  openTo: str(200),
  ctaPrimaryLabel: str(60),
  ctaPrimaryHref: safeHref.default("/projects"),
  ctaSecondaryLabel: str(60),
  ctaSecondaryHref: safeHref.default("/contact"),
});

export const aboutSchema = z.object({
  background: strArr,
  motivation: strArr,
  goals: strArr,
  currentlyStudying: strArr,
});

export const homeSection = z.object({
  label: z.string().min(1).max(60),
  value: z.string().max(10).default("yes"),
});

export const settingsSchema = z.object({
  siteUrl: z.string().url().max(300),
  siteTitle: reqStr(160),
  siteDescription: str(400),
  keywords: strArr,
  ogImagePath: assetPath.default(""),
  allowIndexing: z.boolean().default(true),
  contactIntro: str(500),
  collaborationMessage: str(1000),
  internshipMessage: str(1000),
  responseNote: str(300),
  footerNoteLight: str(200),
  footerNoteDark: str(200),
  /** Home sections: label = section id, value = "yes" | "no" (visible). Order = display order. */
  homeSections: z.array(homeSection).default([]),
});

/* ────────────────────────────── Collections ────────────────────────────── */

export const researchSchema = z.object({
  title: reqStr(160),
  slug: slugSchema,
  question: str(300),
  description: str(3000),
  topics: strArr,
  stage: z.enum(["active", "exploring", "foundational"]).default("exploring"),
  relatedProjectSlugs: strArr,
  featured: z.boolean().default(false),
});

export const educationSchema = z.object({
  institution: reqStr(200),
  degree: reqStr(200),
  field: str(200),
  period: str(60),
  location: str(160),
  statusText: str(80),
  grade: str(80),
  description: str(2000),
  coursework: strArr,
  academicInterests: strArr,
  highlights: strArr,
  logoPath: assetPath.default(""),
});

export const experienceSchema = z.object({
  role: reqStr(160),
  organization: reqStr(200),
  type: z.enum(["research", "internship", "open-source", "community", "leadership"]),
  period: str(60),
  location: str(160),
  summary: str(1500),
  highlights: strArr,
  technologies: strArr,
  links: z.array(linkItem).default([]),
  logoPath: assetPath.default(""),
  currentRole: z.boolean().default(false),
  placeholder: z.boolean().default(false),
});

export const projectSchema = z.object({
  title: reqStr(160),
  slug: slugSchema,
  tagline: str(200),
  summary: str(1000),
  category: z.enum(["research", "software", "simulation", "open-source", "coursework", "hardware"]),
  projectStatus: z.enum(["active", "completed", "in-progress", "archived", "planned"]),
  period: str(60),
  featured: z.boolean().default(false),
  technologies: strArr,
  tags: strArr,
  problem: str(2000),
  motivation: str(2000),
  architecture: strArr,
  features: strArr,
  challenges: strArr,
  results: strArr,
  limitations: strArr,
  futureWork: strArr,
  links: z.array(linkItem).default([]),
  collaborators: strArr,
  diagram: z.enum(["", "circuit", "qkd", "radar", "audio", "room", "attendance", "network"]).default(""),
  metrics: z.array(pair).default([]),
  coverImage: assetPath.default(""),
  gallery: z.array(assetPath).default([]),
  videoPath: assetPath.default(""),
  modelPath: assetPath.default(""),
  seoTitle: str(160),
  seoDescription: str(300),
});

export const publicationSchema = z.object({
  title: reqStr(300),
  slug: slugSchema,
  authors: strArr,
  type: z.enum(["paper", "preprint", "poster", "technical-report", "research-note", "presentation", "workshop"]),
  venue: str(300),
  year: str(20),
  abstract: str(3000),
  citation: str(1000),
  doi: str(120),
  arxiv: str(60),
  pdfPath: assetPath.default(""),
  codeUrl: z.union([safeHref, z.literal("")]).default(""),
  datasetUrl: z.union([safeHref, z.literal("")]).default(""),
  presentationUrl: z.union([safeHref, z.literal("")]).default(""),
  featured: z.boolean().default(false),
});

export const writingSchema = z.object({
  title: reqStr(200),
  slug: slugSchema,
  description: str(500),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).default(""),
  readingTime: str(30),
  category: str(80),
  tags: strArr,
  coverImage: assetPath.default(""),
  /** Markdown body — sanitized before rendering. */
  body: z.string().max(200_000).default(""),
  relatedProjectSlugs: strArr,
  seoTitle: str(160),
  seoDescription: str(300),
});

export const skillCategorySchema = z.object({
  title: reqStr(120),
  note: str(300),
  skills: z.array(pair).default([]),
  featured: z.boolean().default(false),
});

export const achievementSchema = z.object({
  title: reqStr(200),
  organization: str(200),
  kind: z.enum(["program", "community", "competition", "certification", "scholarship"]),
  date: str(60),
  description: str(1000),
  certificatePath: assetPath.default(""),
  verificationUrl: z.union([safeHref, z.literal("")]).default(""),
  imagePath: assetPath.default(""),
  featured: z.boolean().default(false),
  placeholder: z.boolean().default(false),
});

export const navigationSchema = z.object({
  label: reqStr(60),
  href: safeHref,
  external: z.boolean().default(false),
  showDesktop: z.boolean().default(true),
  showMobile: z.boolean().default(true),
});

export const socialLinkSchema = z.object({
  label: reqStr(60),
  href: safeHref,
  icon: z.enum(["github", "linkedin", "email", "cv", "scholar", "orcid", "twitter", "website"]),
  placeholder: z.boolean().default(false),
});

export const assetReferenceSchema = z.object({
  name: reqStr(200),
  path: assetPath,
  type: z.enum(["image", "document", "video", "model", "audio", "diagram", "archive", "other"]),
  alt: str(300),
  caption: str(300),
  width: z.number().int().nonnegative().optional(),
  height: z.number().int().nonnegative().optional(),
  size: z.number().int().nonnegative().optional(),
  relatedSlug: str(120),
  notes: str(500),
});

export const pageSchema = z.object({
  title: reqStr(180),
  slug: slugSchema,
  eyebrow: str(80),
  description: str(600),
  seoTitle: str(180),
  metaDescription: str(400),
  keywords: strArr,
  ogTitle: str(180),
  ogDescription: str(400),
  ogImagePath: assetPath.default(""),
  canonicalUrl: z.string().url().max(500).or(z.literal("")).default(""),
  allowIndexing: z.boolean().default(true),
  content: z.array(pair).default([]),
});

/* ─────────────────────────────── Type map ──────────────────────────────── */

export const collectionSchemas = {
  pages: pageSchema,
  research: researchSchema,
  education: educationSchema,
  experience: experienceSchema,
  projects: projectSchema,
  publications: publicationSchema,
  writing: writingSchema,
  skills: skillCategorySchema,
  achievements: achievementSchema,
  navigation: navigationSchema,
  "social-links": socialLinkSchema,
  assets: assetReferenceSchema,
} as const;

export const singletonSchemas = {
  profile: profileSchema,
  about: aboutSchema,
  settings: settingsSchema,
} as const;

export type CollectionType = keyof typeof collectionSchemas;
export type SingletonType = keyof typeof singletonSchemas;

export const collectionTypes = Object.keys(collectionSchemas) as CollectionType[];
export const singletonTypes = Object.keys(singletonSchemas) as SingletonType[];

// Object.hasOwn (not `in`) so prototype keys like "__proto__", "constructor",
// and "toString" are rejected as unknown types instead of matching the chain.
export function isCollectionType(t: string): t is CollectionType {
  return Object.hasOwn(collectionSchemas, t);
}
export function isSingletonType(t: string): t is SingletonType {
  return Object.hasOwn(singletonSchemas, t);
}

/** Server-managed fields present on every collection document. */
export interface BaseDoc {
  /** Stable migration id — survives export/import across databases. */
  mid: string;
  status: "draft" | "published" | "archived";
  order: number;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export type ProfileData = z.infer<typeof profileSchema>;
export type AboutData = z.infer<typeof aboutSchema>;
export type SettingsData = z.infer<typeof settingsSchema>;
export type ResearchDoc = z.infer<typeof researchSchema> & BaseDoc;
export type EducationDoc = z.infer<typeof educationSchema> & BaseDoc;
export type ExperienceDoc = z.infer<typeof experienceSchema> & BaseDoc;
export type ProjectDoc = z.infer<typeof projectSchema> & BaseDoc;
export type PublicationDoc = z.infer<typeof publicationSchema> & BaseDoc;
export type WritingDoc = z.infer<typeof writingSchema> & BaseDoc;
export type SkillCategoryDoc = z.infer<typeof skillCategorySchema> & BaseDoc;
export type AchievementDoc = z.infer<typeof achievementSchema> & BaseDoc;
export type NavigationDoc = z.infer<typeof navigationSchema> & BaseDoc;
export type SocialLinkDoc = z.infer<typeof socialLinkSchema> & BaseDoc;
export type AssetReferenceDoc = z.infer<typeof assetReferenceSchema> & BaseDoc;
export type PageDoc = z.infer<typeof pageSchema> & BaseDoc;
