# Design System

One person, two deliberate presentations. Both themes share the same content, routes, and
component structure — the identity shift is carried by design tokens, typography, and
theme-gated decorative layers.

## The two identities

### Light — "The Monograph" (academic website)

The feel of a well-typeset research monograph or modern faculty page.

- **Surfaces**: warm paper (`#faf9f6`), white panels, hairline rules (`#e7e4db`)
- **Ink**: near-black warm ink with two muted steps for secondary text
- **Accent**: deep crimson (`#8c2332`) — journal-cover red; secondary navy (`#1f3a5f`)
- **Display type**: Source Serif 4 for headings; first-letter drop cap on the About page
- **Shape**: sharp editorial corners (`--radius-panel: 0.25rem`), flat shadows
- **Details**: numbered sections (`01`, `02`), "Fig." captions, small-caps mono metadata

### Dark — "The Laboratory" (research instrument)

The feel of a scientific instrument dashboard in a quantum lab at night.

- **Surfaces**: void navy (`#060a12`), layered raised panels, low-alpha slate borders
- **Ink**: cool light text with muted slate steps
- **Accent**: instrument cyan (`#3fd6ee`); secondary violet (`#a78bfa`); glow used only on
  status dots, the Bloch vector, and hover borders
- **Display type**: Inter (sans) — headings tighten up; nav and labels switch to uppercase mono
- **Shape**: soft glass corners (`--radius-panel: 0.875rem`), depth shadows + faint glow
- **Details**: lab-grid backdrops, pulsing status dot in the header ("Lab"), blinking cursor
  after the role line, `|ψ⟩` flourishes, live canvas visuals

## Token system

All tokens are CSS custom properties defined in `app/globals.css` on `:root` (light) and
`.dark` (dark), then mapped to Tailwind utilities via `@theme inline`:

| Token | Utility | Purpose |
| --- | --- | --- |
| `--background` | `bg-background` | Page background |
| `--surface` | `bg-surface` | Panels, cards |
| `--raised` | `bg-raised` | Tinted secondary surfaces, chips |
| `--line` / `--line-strong` | `border-line` … | Hairlines and emphasized borders |
| `--ink` / `--ink-secondary` / `--ink-faint` | `text-ink` … | Three-step text hierarchy |
| `--accent` / `--accent-strong` / `--accent-soft` | `text-accent` … | Primary accent (crimson ↔ cyan) |
| `--accent-2` / `--accent-2-soft` | `text-accent-2` … | Secondary accent (navy ↔ violet) |
| `--radius-panel` / `--radius-control` | `rounded-panel` … | Shape language (sharp ↔ soft) |
| `--shadow-panel(-hover)` | `shadow-panel` | Elevation (flat ↔ glow) |
| `--display-family` | `font-display` | Serif in light, sans in dark |

Because the radius, shadow, and display-font tokens flip with the theme, the *same markup*
reads as an editorial document in light mode and an instrument panel in dark mode.

## Typography

Three families, loaded with `next/font` (self-hosted, `display: swap`):

- **Source Serif 4** (`--font-source-serif`) — display headings in light mode
- **Inter** (`--font-inter`) — body/UI everywhere; display headings in dark mode
- **JetBrains Mono** (`--font-jetbrains`) — metadata, labels, dates, code, readouts

Utility classes: `.section-label` (accent mono eyebrow), `.meta-label` (faint mono metadata),
`.prose-content` (article body with heading/code/list/blockquote styles).

## Component classes

Defined in `@layer components` in `globals.css`:

- `.panel` / `.panel-interactive` — the universal surface; hover glow only in dark
- `.btn-primary` / `.btn-secondary` — buttons following `--radius-control`
- `.link-inline` — accent underlined text links
- `.lab-grid` — dark-mode-only grid backdrop (applied with `hidden dark:block`)
- `.container-page` (max-w-5xl) / `.container-wide` (max-w-6xl)
- `.skip-link` — accessible skip-to-content

## Motion

No animation library. Three mechanisms:

1. **Scroll reveal** — `components/reveal.tsx` adds `.is-visible` via IntersectionObserver.
   The CSS is gated on a `.js` class set in `app/layout.tsx`, so content is fully visible
   without JavaScript. `prefers-reduced-motion` disables the transition entirely.
2. **CSS keyframes** — `fade-up`, `fade-in`, `pulse-soft` (status dots), `blink` (cursor),
   registered as `--animate-*` theme tokens.
3. **Canvas loops** — see below.

## Canvas visuals (the "3D")

Two hand-rolled visuals, both plain 2D canvas (no WebGL, no three.js):

- `components/visuals/quantum-field.tsx` — drifting node field with proximity
  "entanglement" links and pointer repulsion (home hero backdrop, dark only)
- `components/visuals/bloch-sphere.tsx` — wireframe Bloch sphere with hand-rolled 3D
  projection, precessing state vector `|ψ⟩`, and pointer-driven view tilt (hero panel and
  research page, dark only)

Both run through `lib/use-canvas-animation.ts`, which guarantees:

- devicePixelRatio-aware rendering (capped at 2×)
- pause when scrolled off-screen (IntersectionObserver) or the tab is hidden
- a **single static frame** instead of a loop under `prefers-reduced-motion`
- full cleanup on unmount

They are loaded through `components/visuals/dark-visuals.tsx`, which lazy-imports them with
`next/dynamic` **only after hydration and only in dark mode** — light mode never downloads
or runs them. Since they draw on 2D canvas, there is no WebGL-unavailable failure mode; if
canvas itself is unavailable the component silently renders nothing (they are decorative,
`aria-hidden`, and never carry information that exists nowhere else).

## Focus & accessibility

- Global `:focus-visible` outline in accent color (offset 3px)
- `::selection` inverts to accent
- Theme toggle is a `role="switch"` with `aria-checked` and descriptive labels
- All decorative elements (`▸`, numbers, canvases, diagrams' chrome) are `aria-hidden`
