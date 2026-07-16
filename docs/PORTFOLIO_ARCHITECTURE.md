# Portfolio Architecture

## Stack

- **Next.js 16** (App Router, Turbopack) + **TypeScript** (strict)
- **Tailwind CSS v4** (CSS-first config in `app/globals.css`)
- **next-themes** — class-based theme switching with system detection and no flash
- **lucide-react** — single icon library (brand marks inlined in `components/icons.tsx`)
- No animation, 3D, or state-management libraries

## Route map

| Route | File | Rendering |
| --- | --- | --- |
| `/` | `app/page.tsx` | Static |
| `/about` | `app/about/page.tsx` | Static |
| `/research` | `app/research/page.tsx` | Static |
| `/projects` | `app/projects/page.tsx` | Static |
| `/projects/[slug]` | `app/projects/[slug]/page.tsx` | SSG via `generateStaticParams` |
| `/experience` | `app/experience/page.tsx` | Static |
| `/publications` | `app/publications/page.tsx` | Static |
| `/writing` | `app/writing/page.tsx` | Static |
| `/writing/[slug]` | `app/writing/[slug]/page.tsx` | SSG via `generateStaticParams` |
| `/contact` | `app/contact/page.tsx` | Static |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | Generated |
| `/opengraph-image` | `app/opengraph-image.tsx` | `ImageResponse` OG card |
| 404 / error | `app/not-found.tsx`, `app/error.tsx` | Static / client boundary |

Every page is prerendered at build time — there is no runtime data fetching.

## Component boundaries

Server Components by default. The only Client Components are those that need interaction:

- `site-header.tsx` — scroll state, mobile menu
- `theme-provider.tsx`, `theme-toggle.tsx` — theming
- `reveal.tsx` — IntersectionObserver scroll reveal
- `contact-form.tsx` — validation + mailto composition
- `visuals/*` — canvas animations (lazy, dark-mode-only)
- `app/error.tsx` — error boundary (required to be client)

Everything else — pages, cards, diagrams, footers, content renderers — is server-rendered.

## Content architecture

`data/types.ts` defines the models; each `data/*.ts` file exports typed content consumed by
pages. The flow is one-directional: **data → server components → HTML**. Articles use a
typed block model (`ContentBlock`: `p`, `h2`, `h3`, `list`, `code`, `quote`, `aside`)
rendered by `components/content-blocks.tsx` — no MDX pipeline to maintain, and content
stays type-checked. If the writing volume grows, swapping the block model for MDX only
touches `data/writing.ts` and `content-blocks.tsx`.

### Honesty conventions

- `placeholder: true` on links, experience, and achievements renders a visible
  "Placeholder · edit data/…" chip (`components/placeholder-note.tsx`).
- `data/publications.ts` is intentionally empty; the page renders a professional
  "research in progress" state rather than invented citations.
- Project diagrams are generated SVG schematics (`components/project-diagram.tsx`),
  not fake screenshots.

## Theme system

- `next-themes` with `attribute="class"`, `defaultTheme="system"`, persisted preference,
  and its built-in pre-hydration script (no theme flash).
- `suppressHydrationWarning` on `<html>` (required by next-themes).
- Structural theme differences use CSS only (`dark:` variants + flipped tokens), so
  server-rendered HTML is identical for both themes — no hydration mismatch, no
  layout-shifting theme swap.
- Canvas visuals additionally gate on `resolvedTheme` after mount so light mode never
  loads their code (see `visuals/dark-visuals.tsx`).

## SEO

- Central `metadataBase` + title template in `app/layout.tsx`; per-page `metadata` exports
- JSON-LD: `Person` (layout), `SoftwareSourceCode` (project pages), `TechArticle` (articles)
- `app/sitemap.ts` and `app/robots.ts` derive from the content files automatically
- Dynamic OG image at `app/opengraph-image.tsx` in the laboratory identity
- Keywords come from `data/profile.ts` and are woven into real copy, not stuffed

## Performance decisions

- Zero client-side data fetching; every route is static HTML
- Canvas visuals: lazy `next/dynamic` import, dark-mode-only, DPR-capped, paused when
  off-screen or tab-hidden, static frame under reduced motion
- Fonts self-hosted via `next/font` with `display: swap`
- No hero images to shift layout; the theme toggle reserves its box pre-hydration
- Scroll reveal uses transform/opacity only (compositor-friendly)

## Accessibility

- Skip-to-content link, semantic landmarks (`header`, `nav`, `main`, `footer`)
- One `h1` per page; sections labelled via `aria-labelledby`
- Keyboard: all interactions are native buttons/links; `:focus-visible` ring everywhere
- Theme toggle: `role="switch"` + `aria-checked` + descriptive label
- Forms: explicit labels, `aria-invalid`, `role="alert"` errors, `role="status"` confirmation
- Reduced motion: CSS transitions collapse to ~0ms; canvas loops render one static frame
- No-JS: content fully visible (reveal animations arm only when JS adds the `js` class);
  navigation, theming defaults, and all content work without JavaScript

## Deployment

`npm run build` produces a fully static site. Deploy to Vercel as-is, or any Node host with
`npm run start`. Remember to set `siteUrl` in `data/profile.ts` before the first deploy so
canonical URLs, the sitemap, and JSON-LD point at the real domain.
