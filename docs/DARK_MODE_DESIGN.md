# Dark-Mode Design — "Computational Research Space"

The dark identity is a quiet, typography-led research space: deep neutral field, one cyan
accent, hairline structure, and a single meaningful quantum visual. It is deliberately
**not** a simulated operating system, a dashboard, or a particle demo.

Reference research is in [`DARK_MODE_RESEARCH.md`](./DARK_MODE_RESEARCH.md); the audit
that motivated the redesign is in [`SITE_AUDIT.md`](./SITE_AUDIT.md).

## Why the previous design was replaced

The prior dark mode mixed two incompatible generations (a glowing "laboratory" on inner
pages, a fake-OS "atlas" on the home page) and leaned on invented interface telemetry
("|ψ〉 0.742", "State 00", map coordinates), a perspective "tron floor" grid, a vignette,
a permanent scanline, condensed-uppercase mega type with clipped leading, and `!important`
sizing hacks. The audit lists each defect; all were removed rather than layered over.

## Final concept

One coherent system across **every** public route:

- **Base**: near-black blue (`#04070d`), three-step ink scale, hairline borders at low alpha.
- **Accent**: one cyan (`#5fe0ef`); violet reserved for tiny secondary indices.
- **Type**: Inter for display and body (large, sentence-case, tight tracking — never
  condensed uppercase), JetBrains Mono strictly for metadata (dates, categories, statuses,
  figure captions). Same `next/font` setup as light mode; no new families.
- **Honesty rule**: every visible label is real data from MongoDB (role, institute,
  availability, statuses, counts). No fabricated readouts, ever.

## Background system (`components/dark-experience/space-shell.tsx`)

One fixed, pointer-events-none stack behind all routes — **zero canvases**:

1. **Field** — a radial tint whose color and focal point are CSS variables (`--zone`,
   `--zone-x/y`) set per section; a second, fainter radial follows the pointer.
2. **Lattice** — a flat dot grid masked around the zone focal point (no perspective).
3. **Grain** — an inline-SVG film-grain tile at 5% opacity.

Sections declare `data-zone="hero|projects|research|writing|contact"`. An
IntersectionObserver stamps the current zone on `<html>`, so scrolling shifts the
atmosphere gradually (900 ms ease). Scroll progress feeds a hairline in the header
(`.site-progress`). Everything writes CSS variables directly — no React renders — and all
listeners attach **only in dark mode** and detach on theme switch. Pointer tracking is
skipped for coarse pointers and reduced motion.

## Hero

Asymmetric two-column composition: identity column (kicker, name at
`clamp(3.1rem → 6.5rem)`, role, headline, intro, CTAs, social links) beside a **bounded
figure** — the quantum-state portrait — with a real status panel (availability, institute,
degree, location from the profile document) beneath it.

The visual (`quantum-state-field.tsx`) is 2D canvas: Bloch-orbit geometry, interference
contours, a precessing state vector, orbiting probability nodes; pointer position shifts
the phase. It is lazy-loaded (`next/dynamic`, no SSR) and mounted only in dark mode.
`quantum-state-visual.tsx` renders a **static SVG of the same geometry** during SSR, before
mount, and therefore also without JavaScript. `lib/use-canvas-animation.ts` supplies the
performance guarantees: DPR cap (2×), pause off-screen, pause in hidden tabs, a single
static frame under `prefers-reduced-motion`, full cleanup on unmount. If canvas is
unavailable the SVG simply remains — there is no WebGL dependency at all.

## Motion system

Three mechanisms, shared timing (`cubic-bezier(.22,1,.36,1)`, 200–900 ms):

1. **Scroll-driven reveals** — `animation-timeline: view()` on project articles, writing
   rows, and section headings (progressive enhancement; browsers without support just show
   content).
2. **Microinteractions** — nav underline sweep, arrow nudges on links, row wash on hover,
   schematic border tint on project hover. All reversible, ≤250 ms.
3. **Transitions** — route changes fade/rise 240 ms (compositor-only); theme switches use
   the View Transitions API with a simple cross-fade.

A global `prefers-reduced-motion` block disables every animation and transition,
including the shell tint transitions and the canvas loop (static frame).

## Section design (dark home)

1. **Hero** — identity + state portrait + real status.
2. **Currently working on** — indexed two-column list from the profile document.
3. **Selected work** — full-width editorial articles: sticky copy column (index, category,
   status, title, tagline, summary, technologies, case-study link) beside the project's
   SVG system schematic with problem/result excerpts. No card grid.
4. **Research** — the interactive research map (below).
5. **Writing** — indexed rows with date, title, description, reading time.
6. **Contact** — oversized statement + email action.

Section order/visibility still follows the `homeSections` site setting, identically to the
light home. Both home trees render from the same MongoDB props — the light tree is
untouched apart from removing dead dark-mode classes.

## Research map (`components/visuals/research-constellation.tsx`)

An SVG node map of research areas around a slowly rotating core, with a detail panel
showing the selected area's question, description, topics, stage, and **related projects
resolved from MongoDB slugs**. Fully keyboard-operable (Tab focuses nodes, arrow keys move
between them, `aria-pressed`/`aria-live` wired), no hover-only information, and on mobile
it becomes a two-column button grid with the detail panel below. The `/research` route
keeps the complete textual list for both themes, so the visualization is never the only
representation.

## Inner pages

`PageHeader` takes explicit `zone` and `index` props (no string-sniffing) and renders the
shared kicker + a clamped editorial title in dark. Project case studies use the same
schematic frame, numbered sections with generous rhythm, and metric readouts as plain
hairline tiles. Publications, writing, experience, and contact inherit the system
automatically through tokens and shared components.

## Performance safeguards

- One canvas per page maximum (hero only), lazy-loaded, dark-only, paused off-screen/hidden.
- Background shell is three static-painting layers driven by CSS variables; no rAF loop.
- No backdrop blur on content surfaces (header only), no `background-attachment: fixed`.
- Route/theme transitions are opacity/transform only.
- ~500 lines of orphaned components and dead CSS removed.

## How to modify or disable effects

- **Disable the background system**: remove `<SpaceShell />` from
  `components/public-chrome.tsx` — the site is fully functional without it.
- **Change zone tints**: edit the `.dark[data-zone=…]` variables in `app/globals.css`.
- **Disable the hero canvas**: have `QuantumStateVisual` return `<StaticStatePortrait />`
  unconditionally.
- **Tune motion**: reveal ranges live in the `@supports (animation-timeline: view())`
  block; route/theme transitions in the same dark layer of `globals.css`.

## Known limitations

- Scroll-driven reveals require `animation-timeline: view()` (Chromium 115+; other engines
  see content immediately with no reveal).
- The home page ships both theme trees (documented tradeoff in the audit) because the two
  layouts are structurally different; inner pages are single-markup.
- The theme cross-fade requires the View Transitions API; without it the switch is instant.
