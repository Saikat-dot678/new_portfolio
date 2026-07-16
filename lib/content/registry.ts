/**
 * Content-type registry — the single source of truth that drives the admin
 * panel. Each entry declares how a content type is listed and edited; the
 * generic list/edit pages and server actions read this instead of having
 * one hand-written CRUD per type.
 *
 * This file is intentionally serializable (no functions, no zod) so field
 * specs can be passed straight into Client Components.
 */

export type FieldSpec =
  | { kind: "text"; name: string; label: string; help?: string; required?: boolean; placeholder?: string }
  | { kind: "slug"; name: string; label: string; help?: string; fromField?: string }
  | { kind: "textarea"; name: string; label: string; help?: string; rows?: number; required?: boolean }
  | { kind: "markdown"; name: string; label: string; help?: string; rows?: number }
  | { kind: "number"; name: string; label: string; help?: string }
  | { kind: "checkbox"; name: string; label: string; help?: string }
  | { kind: "select"; name: string; label: string; options: { value: string; label: string }[]; help?: string }
  | { kind: "stringList"; name: string; label: string; help?: string; rows?: number }
  | { kind: "tags"; name: string; label: string; help?: string }
  | { kind: "pairList"; name: string; label: string; labels: [string, string]; help?: string }
  | { kind: "links"; name: string; label: string; help?: string }
  | { kind: "asset"; name: string; label: string; help?: string };

export interface TypeConfig {
  /** URL key, e.g. /admin/content/projects */
  key: string;
  /** MongoDB collection name. */
  collection: string;
  labelSingular: string;
  labelPlural: string;
  description: string;
  /** Field shown as the row title in list views. */
  titleField: string;
  subtitleField?: string;
  /** Whether documents have a public slug (enables duplicate-slug checks). */
  hasSlug: boolean;
  /** Public route prefix for preview links, e.g. "/projects/" (+ slug). */
  publicPath?: string;
  fields: FieldSpec[];
}

const linkHelp = "Label + URL. URLs must start with /, https:// or mailto:";

export const typeRegistry: Record<string, TypeConfig> = {
  pages: {
    key: "pages",
    collection: "pages",
    labelSingular: "Page",
    labelPlural: "Pages & SEO",
    description: "Public route headings, introductions, metadata, indexing, and structured page copy.",
    titleField: "title",
    subtitleField: "slug",
    hasSlug: true,
    fields: [
      { kind: "text", name: "title", label: "Page title", required: true },
      { kind: "slug", name: "slug", label: "Route key", fromField: "title", help: "Examples: home, about, research, projects." },
      { kind: "text", name: "eyebrow", label: "Eyebrow" },
      { kind: "textarea", name: "description", label: "Visible introduction", rows: 3 },
      { kind: "text", name: "seoTitle", label: "SEO title" },
      { kind: "textarea", name: "metaDescription", label: "Meta description", rows: 2 },
      { kind: "tags", name: "keywords", label: "Keywords" },
      { kind: "text", name: "ogTitle", label: "Open Graph title" },
      { kind: "textarea", name: "ogDescription", label: "Open Graph description", rows: 2 },
      { kind: "asset", name: "ogImagePath", label: "Open Graph image path" },
      { kind: "text", name: "canonicalUrl", label: "Canonical URL", help: "Leave empty to use the configured site URL and route." },
      { kind: "checkbox", name: "allowIndexing", label: "Allow search-engine indexing" },
      { kind: "pairList", name: "content", label: "Structured page copy", labels: ["Content key", "Text"], help: "Optional route-specific labels or supporting copy." },
    ],
  },
  research: {
    key: "research",
    collection: "researchInterests",
    labelSingular: "Research interest",
    labelPlural: "Research interests",
    description: "Areas of inquiry shown on /research and the home page.",
    titleField: "title",
    subtitleField: "question",
    hasSlug: true,
    publicPath: "/research#",
    fields: [
      { kind: "text", name: "title", label: "Title", required: true },
      { kind: "slug", name: "slug", label: "Slug", fromField: "title" },
      { kind: "textarea", name: "question", label: "Guiding question", rows: 2, help: "Shown as the italic/mono question line." },
      { kind: "textarea", name: "description", label: "Description", rows: 5 },
      { kind: "tags", name: "topics", label: "Topics" },
      {
        kind: "select",
        name: "stage",
        label: "Stage",
        options: [
          { value: "active", label: "Active work" },
          { value: "exploring", label: "Exploring" },
          { value: "foundational", label: "Foundational" },
        ],
      },
      { kind: "tags", name: "relatedProjectSlugs", label: "Related project slugs", help: "Slugs of related projects (grounds the area in real work)." },
      { kind: "checkbox", name: "featured", label: "Featured" },
    ],
  },

  education: {
    key: "education",
    collection: "education",
    labelSingular: "Education entry",
    labelPlural: "Education",
    description: "Degrees and academic record shown on /about.",
    titleField: "institution",
    subtitleField: "degree",
    hasSlug: false,
    fields: [
      { kind: "text", name: "institution", label: "Institution", required: true },
      { kind: "text", name: "degree", label: "Degree", required: true },
      { kind: "text", name: "field", label: "Field of study" },
      { kind: "text", name: "period", label: "Period", placeholder: "2024 — 2028" },
      { kind: "text", name: "location", label: "Location" },
      { kind: "text", name: "statusText", label: "Status label", placeholder: "In progress" },
      { kind: "text", name: "grade", label: "CGPA / grade" },
      { kind: "textarea", name: "description", label: "Description", rows: 3 },
      { kind: "tags", name: "coursework", label: "Coursework" },
      { kind: "stringList", name: "academicInterests", label: "Academic interests", help: "One per line." },
      { kind: "stringList", name: "highlights", label: "Highlights", help: "One per line." },
      { kind: "asset", name: "logoPath", label: "Institution logo path" },
    ],
  },

  experience: {
    key: "experience",
    collection: "experience",
    labelSingular: "Experience entry",
    labelPlural: "Experience",
    description: "Timeline entries on /experience (newest first by order).",
    titleField: "role",
    subtitleField: "organization",
    hasSlug: false,
    fields: [
      { kind: "text", name: "role", label: "Role", required: true },
      { kind: "text", name: "organization", label: "Organization", required: true },
      {
        kind: "select",
        name: "type",
        label: "Type",
        options: [
          { value: "research", label: "Research" },
          { value: "internship", label: "Internship" },
          { value: "open-source", label: "Open source" },
          { value: "community", label: "Community" },
          { value: "leadership", label: "Leadership" },
        ],
      },
      { kind: "text", name: "period", label: "Period", placeholder: "2025 — present" },
      { kind: "text", name: "location", label: "Location" },
      { kind: "checkbox", name: "currentRole", label: "Current role" },
      { kind: "textarea", name: "summary", label: "Summary", rows: 3 },
      { kind: "stringList", name: "highlights", label: "Highlights", help: "One per line." },
      { kind: "tags", name: "technologies", label: "Technologies" },
      { kind: "links", name: "links", label: "Links", help: linkHelp },
      { kind: "asset", name: "logoPath", label: "Logo path" },
      { kind: "checkbox", name: "placeholder", label: "Placeholder entry", help: "Shows a visible 'placeholder' marker on the public site." },
    ],
  },

  projects: {
    key: "projects",
    collection: "projects",
    labelSingular: "Project",
    labelPlural: "Projects",
    description: "Full case studies rendered at /projects/[slug].",
    titleField: "title",
    subtitleField: "tagline",
    hasSlug: true,
    publicPath: "/projects/",
    fields: [
      { kind: "text", name: "title", label: "Title", required: true },
      { kind: "slug", name: "slug", label: "Slug", fromField: "title" },
      { kind: "text", name: "tagline", label: "Tagline" },
      { kind: "textarea", name: "summary", label: "Summary", rows: 3, help: "2–3 sentences used on cards and in metadata." },
      {
        kind: "select",
        name: "category",
        label: "Category",
        options: [
          { value: "research", label: "Research" },
          { value: "software", label: "Software" },
          { value: "simulation", label: "Simulation" },
          { value: "open-source", label: "Open source" },
          { value: "coursework", label: "Coursework" },
          { value: "hardware", label: "Hardware / DSP" },
        ],
      },
      {
        kind: "select",
        name: "projectStatus",
        label: "Project status",
        options: [
          { value: "active", label: "Active" },
          { value: "in-progress", label: "In progress" },
          { value: "completed", label: "Completed" },
          { value: "archived", label: "Archived" },
          { value: "planned", label: "Planned" },
        ],
      },
      { kind: "text", name: "period", label: "Period", placeholder: "2025 — present" },
      { kind: "checkbox", name: "featured", label: "Featured on home page" },
      { kind: "tags", name: "technologies", label: "Technologies" },
      { kind: "tags", name: "tags", label: "Tags" },
      { kind: "textarea", name: "problem", label: "Problem statement", rows: 4 },
      { kind: "textarea", name: "motivation", label: "Motivation", rows: 4 },
      { kind: "stringList", name: "architecture", label: "Architecture paragraphs", rows: 6, help: "One paragraph per line." },
      { kind: "stringList", name: "features", label: "Key features", help: "One per line." },
      { kind: "stringList", name: "challenges", label: "Challenges", help: "One per line." },
      { kind: "stringList", name: "results", label: "Results", help: "One per line." },
      { kind: "stringList", name: "limitations", label: "Limitations", help: "One per line." },
      { kind: "stringList", name: "futureWork", label: "Future work", help: "One per line." },
      { kind: "links", name: "links", label: "Links", help: linkHelp },
      { kind: "tags", name: "collaborators", label: "Collaborators" },
      {
        kind: "select",
        name: "diagram",
        label: "Generated schematic",
        options: [
          { value: "", label: "None" },
          { value: "circuit", label: "Quantum circuit" },
          { value: "qkd", label: "QKD channel" },
          { value: "radar", label: "Radar" },
          { value: "audio", label: "Audio DOA" },
          { value: "room", label: "Digital twin" },
          { value: "attendance", label: "Attendance flow" },
          { value: "network", label: "Network" },
        ],
      },
      { kind: "pairList", name: "metrics", label: "Metrics readouts", labels: ["Label", "Value"] },
      { kind: "asset", name: "coverImage", label: "Cover image path" },
      { kind: "stringList", name: "gallery", label: "Gallery image paths", help: "One path per line." },
      { kind: "asset", name: "videoPath", label: "Video path / URL" },
      { kind: "asset", name: "modelPath", label: "3D model path" },
      { kind: "text", name: "seoTitle", label: "SEO title (optional)" },
      { kind: "textarea", name: "seoDescription", label: "SEO description (optional)", rows: 2 },
    ],
  },

  publications: {
    key: "publications",
    collection: "publications",
    labelSingular: "Publication",
    labelPlural: "Publications",
    description: "Papers, preprints, posters, and reports on /publications.",
    titleField: "title",
    subtitleField: "venue",
    hasSlug: true,
    publicPath: "/publications#",
    fields: [
      { kind: "text", name: "title", label: "Title", required: true },
      { kind: "slug", name: "slug", label: "Slug", fromField: "title" },
      { kind: "tags", name: "authors", label: "Authors" },
      {
        kind: "select",
        name: "type",
        label: "Type",
        options: [
          { value: "paper", label: "Paper" },
          { value: "preprint", label: "Preprint" },
          { value: "poster", label: "Poster" },
          { value: "technical-report", label: "Technical report" },
          { value: "research-note", label: "Research note" },
          { value: "presentation", label: "Presentation" },
          { value: "workshop", label: "Workshop" },
        ],
      },
      { kind: "text", name: "venue", label: "Venue" },
      { kind: "text", name: "year", label: "Year" },
      { kind: "textarea", name: "abstract", label: "Abstract", rows: 5 },
      { kind: "textarea", name: "citation", label: "Citation (formatted)", rows: 3 },
      { kind: "text", name: "doi", label: "DOI" },
      { kind: "text", name: "arxiv", label: "arXiv ID" },
      { kind: "asset", name: "pdfPath", label: "PDF path" },
      { kind: "text", name: "codeUrl", label: "Code URL" },
      { kind: "text", name: "datasetUrl", label: "Dataset URL" },
      { kind: "text", name: "presentationUrl", label: "Presentation URL" },
      { kind: "checkbox", name: "featured", label: "Featured" },
    ],
  },

  writing: {
    key: "writing",
    collection: "articles",
    labelSingular: "Article",
    labelPlural: "Writing",
    description: "Articles and notes rendered at /writing/[slug] (Markdown).",
    titleField: "title",
    subtitleField: "description",
    hasSlug: true,
    publicPath: "/writing/",
    fields: [
      { kind: "text", name: "title", label: "Title", required: true },
      { kind: "slug", name: "slug", label: "Slug", fromField: "title" },
      { kind: "textarea", name: "description", label: "Description", rows: 2 },
      { kind: "text", name: "date", label: "Published date", placeholder: "2026-07-16" },
      { kind: "text", name: "updated", label: "Updated date (optional)", placeholder: "YYYY-MM-DD" },
      { kind: "text", name: "readingTime", label: "Reading time", placeholder: "8 min" },
      { kind: "text", name: "category", label: "Category" },
      { kind: "tags", name: "tags", label: "Tags" },
      { kind: "asset", name: "coverImage", label: "Cover image path" },
      { kind: "markdown", name: "body", label: "Body (Markdown)", rows: 24, help: "Headings, lists, code fences, quotes, tables, links and images are supported." },
      { kind: "tags", name: "relatedProjectSlugs", label: "Related project slugs" },
      { kind: "text", name: "seoTitle", label: "SEO title (optional)" },
      { kind: "textarea", name: "seoDescription", label: "SEO description (optional)", rows: 2 },
    ],
  },

  skills: {
    key: "skills",
    collection: "skills",
    labelSingular: "Skill category",
    labelPlural: "Skills",
    description: "Skill groups shown on /about.",
    titleField: "title",
    subtitleField: "note",
    hasSlug: false,
    fields: [
      { kind: "text", name: "title", label: "Category title", required: true },
      { kind: "text", name: "note", label: "Context note", help: "One line: what this category is used for." },
      { kind: "pairList", name: "skills", label: "Skills", labels: ["Name", "Detail"] },
      { kind: "checkbox", name: "featured", label: "Featured" },
    ],
  },

  achievements: {
    key: "achievements",
    collection: "achievements",
    labelSingular: "Achievement",
    labelPlural: "Achievements",
    description: "Programs, community roles, competitions, certifications.",
    titleField: "title",
    subtitleField: "organization",
    hasSlug: false,
    fields: [
      { kind: "text", name: "title", label: "Title", required: true },
      { kind: "text", name: "organization", label: "Organization" },
      {
        kind: "select",
        name: "kind",
        label: "Kind",
        options: [
          { value: "program", label: "Program" },
          { value: "community", label: "Community" },
          { value: "competition", label: "Competition" },
          { value: "certification", label: "Certification" },
          { value: "scholarship", label: "Scholarship" },
        ],
      },
      { kind: "text", name: "date", label: "Date" },
      { kind: "textarea", name: "description", label: "Description", rows: 3 },
      { kind: "asset", name: "certificatePath", label: "Certificate path" },
      { kind: "text", name: "verificationUrl", label: "Verification URL" },
      { kind: "asset", name: "imagePath", label: "Image path" },
      { kind: "checkbox", name: "featured", label: "Featured" },
      { kind: "checkbox", name: "placeholder", label: "Placeholder entry", help: "Shows a visible 'placeholder' marker on the public site." },
    ],
  },

  navigation: {
    key: "navigation",
    collection: "navigationItems",
    labelSingular: "Navigation item",
    labelPlural: "Navigation",
    description: "Header and footer navigation. Order controls position.",
    titleField: "label",
    subtitleField: "href",
    hasSlug: false,
    fields: [
      { kind: "text", name: "label", label: "Label", required: true },
      { kind: "text", name: "href", label: "Link", required: true, help: "Must start with /, https:// or mailto: — script URLs are rejected." },
      { kind: "checkbox", name: "external", label: "External link (opens in new tab)" },
      { kind: "checkbox", name: "showDesktop", label: "Show on desktop" },
      { kind: "checkbox", name: "showMobile", label: "Show on mobile" },
    ],
  },

  "social-links": {
    key: "social-links",
    collection: "socialLinks",
    labelSingular: "Social link",
    labelPlural: "Social links",
    description: "Profile links shown in the hero, footer, and contact page.",
    titleField: "label",
    subtitleField: "href",
    hasSlug: false,
    fields: [
      { kind: "text", name: "label", label: "Label", required: true },
      { kind: "text", name: "href", label: "URL", required: true },
      {
        kind: "select",
        name: "icon",
        label: "Icon",
        options: [
          { value: "github", label: "GitHub" },
          { value: "linkedin", label: "LinkedIn" },
          { value: "email", label: "Email" },
          { value: "cv", label: "CV / document" },
          { value: "scholar", label: "Google Scholar" },
          { value: "orcid", label: "ORCID" },
          { value: "twitter", label: "X / Twitter" },
          { value: "website", label: "Website" },
        ],
      },
      { kind: "checkbox", name: "placeholder", label: "Placeholder link", help: "Shows an 'update me' hint until replaced." },
    ],
  },

  assets: {
    key: "assets",
    collection: "assetReferences",
    labelSingular: "Asset reference",
    labelPlural: "Assets",
    description: "References to files in /public — the files themselves stay on disk, not in MongoDB.",
    titleField: "name",
    subtitleField: "path",
    hasSlug: false,
    fields: [
      { kind: "text", name: "name", label: "Name", required: true },
      { kind: "text", name: "path", label: "Path", required: true, help: "Site-relative (/uploads/…) or https URL." },
      {
        kind: "select",
        name: "type",
        label: "Type",
        options: [
          { value: "image", label: "Image" },
          { value: "document", label: "Document / PDF" },
          { value: "video", label: "Video" },
          { value: "model", label: "3D model" },
          { value: "audio", label: "Audio" },
          { value: "diagram", label: "Diagram" },
          { value: "archive", label: "Archive" },
          { value: "other", label: "Other" },
        ],
      },
      { kind: "text", name: "alt", label: "Alt text" },
      { kind: "text", name: "caption", label: "Caption" },
      { kind: "number", name: "width", label: "Width (px)" },
      { kind: "number", name: "height", label: "Height (px)" },
      { kind: "number", name: "size", label: "File size (bytes)" },
      { kind: "text", name: "relatedSlug", label: "Related content slug" },
      { kind: "textarea", name: "notes", label: "Notes", rows: 2 },
    ],
  },
};

/* Singleton editors (one document each). */
export const singletonRegistry: Record<string, { key: string; label: string; description: string; fields: FieldSpec[] }> = {
  profile: {
    key: "profile",
    label: "Profile",
    description: "Identity, hero copy, contact details, and CTAs.",
    fields: [
      { kind: "text", name: "name", label: "Full name", required: true },
      { kind: "text", name: "role", label: "Role line", placeholder: "B.Tech CSE · NIT Durgapur" },
      { kind: "textarea", name: "headline", label: "Headline", rows: 2 },
      { kind: "textarea", name: "intro", label: "Introduction", rows: 4 },
      { kind: "stringList", name: "currentFocus", label: "Currently working on", help: "One per line — shown as the home-page strip." },
      { kind: "text", name: "location", label: "Location" },
      { kind: "text", name: "institution", label: "Institution" },
      { kind: "text", name: "degree", label: "Degree" },
      { kind: "text", name: "gradPeriod", label: "Graduation period", placeholder: "2024 — 2028" },
      { kind: "text", name: "email", label: "Email", required: true },
      { kind: "asset", name: "cvPath", label: "CV path", help: "e.g. /cv.pdf once the file exists in public/." },
      { kind: "asset", name: "imagePath", label: "Profile image path", help: "Leave empty to keep the monogram/Bloch-sphere plate." },
      { kind: "text", name: "availability", label: "Availability status", placeholder: "Open to research internships" },
      { kind: "text", name: "openTo", label: "'Open to' line (hero panel)" },
      { kind: "text", name: "ctaPrimaryLabel", label: "Primary CTA label" },
      { kind: "text", name: "ctaPrimaryHref", label: "Primary CTA link" },
      { kind: "text", name: "ctaSecondaryLabel", label: "Secondary CTA label" },
      { kind: "text", name: "ctaSecondaryHref", label: "Secondary CTA link" },
    ],
  },
  about: {
    key: "about",
    label: "About page",
    description: "Narrative paragraphs for /about.",
    fields: [
      { kind: "stringList", name: "background", label: "Background paragraphs", rows: 6, help: "One paragraph per line." },
      { kind: "stringList", name: "motivation", label: "Motivation paragraphs", rows: 5, help: "One paragraph per line." },
      { kind: "stringList", name: "goals", label: "Goals paragraphs", rows: 4, help: "One paragraph per line." },
      { kind: "stringList", name: "currentlyStudying", label: "Currently studying", help: "One item per line." },
    ],
  },
  settings: {
    key: "settings",
    label: "Site settings & SEO",
    description: "Global metadata, contact copy, and home-section layout.",
    fields: [
      { kind: "text", name: "siteUrl", label: "Site URL", required: true, help: "Used for canonical URLs, sitemap, and structured data." },
      { kind: "text", name: "siteTitle", label: "Site title", required: true },
      { kind: "textarea", name: "siteDescription", label: "Meta description", rows: 2 },
      { kind: "tags", name: "keywords", label: "Keywords" },
      { kind: "asset", name: "ogImagePath", label: "Open Graph image path", help: "Leave empty to use the generated OG card." },
      { kind: "checkbox", name: "allowIndexing", label: "Allow search-engine indexing" },
      { kind: "textarea", name: "contactIntro", label: "Contact page intro", rows: 2 },
      { kind: "textarea", name: "collaborationMessage", label: "Collaboration message", rows: 3 },
      { kind: "textarea", name: "internshipMessage", label: "Internship message", rows: 3 },
      { kind: "text", name: "responseNote", label: "Response-time note" },
      { kind: "text", name: "footerNoteLight", label: "Footer note (light mode)" },
      { kind: "text", name: "footerNoteDark", label: "Footer note (dark mode)" },
      {
        kind: "pairList",
        name: "homeSections",
        label: "Home sections (order = display order)",
        labels: ["Section id", "Visible (yes/no)"],
        help: "Section ids: hero, focus, projects, research, writing, contact",
      },
    ],
  },
};

export const adminNavSections = [
  { label: "Pages & SEO", href: "/admin/content/pages" },
  { label: "Profile", href: "/admin/singleton/profile" },
  { label: "About page", href: "/admin/singleton/about" },
  { label: "Research", href: "/admin/content/research" },
  { label: "Education", href: "/admin/content/education" },
  { label: "Experience", href: "/admin/content/experience" },
  { label: "Projects", href: "/admin/content/projects" },
  { label: "Publications", href: "/admin/content/publications" },
  { label: "Writing", href: "/admin/content/writing" },
  { label: "Skills", href: "/admin/content/skills" },
  { label: "Achievements", href: "/admin/content/achievements" },
  { label: "Navigation", href: "/admin/content/navigation" },
  { label: "Social links", href: "/admin/content/social-links" },
  { label: "Assets", href: "/admin/content/assets" },
  { label: "Site settings", href: "/admin/singleton/settings" },
  { label: "Audit log", href: "/admin/audit" },
  { label: "Export", href: "/admin/export" },
  { label: "Import", href: "/admin/import" },
];
