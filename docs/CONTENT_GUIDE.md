# Content Guide

Every piece of personal content is data, not markup. This guide gives the recipe for each
common update. After any change, `npm run typecheck` will catch structural mistakes.

## Update personal information

Edit `data/profile.ts`:

- `name`, `role`, `headline`, `intro` — hero and metadata copy
- `email`, `location` — contact details
- `siteUrl` — **set this to your real domain before deploying**
- `currentFocus` — the "currently working on" strip on the home page

## Change social links

In `data/profile.ts → links`, replace the placeholder URLs (GitHub, LinkedIn) with your
real profiles and **remove the `placeholder: true` flag** — that flag is what renders the
visible "Placeholder" chip. Supported icons: `github`, `linkedin`, `email`, `cv`,
`scholar`, `orcid`, `twitter`, `website` (add more in `components/icons.tsx`).

To add your CV: put the file at `public/cv.pdf`. The `/cv.pdf` link then works everywhere.

## Add a project

Append an entry to `data/projects.ts`. Required fields drive the case-study page:

```ts
{
  slug: "my-new-project",          // becomes /projects/my-new-project
  title: "My New Project",
  tagline: "One line under the title",
  summary: "2–3 sentences for cards and metadata.",
  category: "research",            // research | software | simulation | open-source | coursework | hardware
  status: "active",                // active | completed | in-progress | archived | planned
  period: "2026 — present",
  featured: true,                  // featured projects appear on the home page
  technologies: ["Python", "Qiskit"],
  problem: "…", motivation: "…",
  architecture: ["Paragraph 1", "Paragraph 2"],
  features: ["…"], challenges: ["…"], results: ["…"],
  limitations: ["…"], futureWork: ["…"],          // optional
  links: [{ label: "Source code", href: "https://github.com/…", kind: "github" }],
  diagram: "network",              // optional generated schematic, see below
  metrics: [{ label: "Domain", value: "QKD" }],   // optional readout tiles
}
```

`diagram` picks a generated SVG schematic from `components/project-diagram.tsx`
(`circuit`, `qkd`, `radar`, `audio`, `room`, `attendance`, `network`). To add a custom one,
add a key to the `diagrams` record there and to the `ProjectDiagram` type in `data/types.ts`.

## Add experience

Append to `data/experience.ts` (newest first). Keep `placeholder: true` on template
entries; remove it when the entry is real. `type` controls the timeline label:
`research`, `internship`, `open-source`, `community`, `leadership`.

## Add a publication

Append to `data/publications.ts → publications`. As soon as the array is non-empty, the
"research in progress" empty state is replaced by the formatted publication list with
DOI/arXiv/PDF/code links. Update `inProgressResearch` to reflect your current pipeline.

## Add an article

Append to `data/writing.ts` (newest first). Content is a typed block list:

```ts
blocks: [
  { type: "p", text: "Paragraph." },
  { type: "h2", text: "Section heading" },
  { type: "list", items: ["a", "b"] },              // ordered: true for numbered
  { type: "code", lang: "python", code: "…" },
  { type: "quote", text: "…", cite: "Author" },
  { type: "aside", title: "Note", text: "…" },      // highlighted callout box
]
```

New block types: extend `ContentBlock` in `data/types.ts` and add a case in
`components/content-blocks.tsx`.

## Replace images / add real assets

- **Profile photo**: the site currently uses a monogram plate (light) and Bloch sphere
  (dark) in the hero panel. To use a photo, drop it in `public/` and replace the monogram
  block in `app/page.tsx` with a `next/image` — keep meaningful `alt` text.
- **Project screenshots**: put files in `public/projects/`, then render them on the project
  page (an `images` field on `Project` plus a gallery in `app/projects/[slug]/page.tsx` is
  the natural extension).
- **CV**: `public/cv.pdf`.

## Update achievements

Edit `data/achievements.ts`. The file header lists common verified entries to add
(Qiskit Global Summer School, MLSA, GitHub Campus Expert, IEEE, hackathons). Remove
`placeholder: true` once an entry is real.

## Add a research area

Append to `data/research.ts`. Give it a genuine guiding `question` and set `status`
(`active` / `exploring` / `foundational`). Link related projects in the `relatedProjects`
map at the top of `app/research/page.tsx`.

## Add scholar profiles later

When you create Google Scholar / ORCID / Semantic Scholar profiles, add them to
`data/profile.ts → links` with icons `scholar` / `orcid` — they will appear in the footer,
hero, and contact page automatically, and (once non-placeholder) in the Person JSON-LD.
