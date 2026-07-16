# Content management

## Publication workflow

Every collection entry is `draft`, `published`, or `archived`:

- Drafts are editable and private.
- Published records are eligible for public rendering.
- Archived records remain recoverable in the CMS but disappear publicly.
- Permanent deletion requires typing `DELETE` and is audited.

Duplicating an entry creates a draft with a new stable ID and a unique copy slug. Display order is controlled numerically; lower values appear first. Search, status filtering, and pagination keep lists manageable.

## Managed groups

The registry provides editors for public pages and page-level SEO, profile, about content, research interests, education, experience, projects, publications, writing, skills, achievements, navigation, social links, asset references, and global settings/SEO.

Projects use structured problem, motivation, architecture, features, challenges, results, limitations, future work, metrics, technology, collaborators, diagrams, media paths, and links. Publications are never synthesized by the CMS. Writing uses GitHub-flavoured Markdown with headings, lists, code, links, quotes, tables, and inline mathematical notation as text; public output is sanitized before rendering.

Navigation URLs must begin with `/`, `#`, `http(s)://`, or `mailto:`. Asset references must use a site-relative path or HTTPS URL.

## Public behaviour

Public content is fetched in Server Components. Optional empty sections render safely; publication pages keep an honest empty state. Detail metadata, sitemap records, navigation, contact copy, and home-section visibility/order are database-driven. The root profile and settings supply structured data and global metadata.

If MongoDB cannot be reached within the short selection timeout, public reads use the bundled seed representation. This is availability protection, not an alternate write path. The admin interface will report the outage and refuse mutations.

## Adding a content field

1. Extend the Zod schema in `lib/content/schemas.ts`.
2. Add its editor field to `lib/content/registry.ts`.
3. Add a fallback mapping in `lib/content/fallback.ts`.
4. Expose only public-safe data through `lib/content/public-site.ts`.
5. Update the public component and export compatibility notes if needed.
6. Run type checking, lint, export/import validation, and a production build.

## Asset references

Use paths such as `/images/profile.webp` or an HTTPS object-storage URL. The export includes an asset manifest with type, relation, alt text, local existence, and known size. The optional asset-bundling export copies only resolved files beneath `public/` and rejects traversal outside that root.
