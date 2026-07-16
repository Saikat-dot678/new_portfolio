# Site Audit — July 2026

Full inspection of the repository and running site before the dark-mode redesign.
Baseline at audit time: `tsc` clean, ESLint clean, production build succeeding, all public
routes returning 200, admin protection verified (pages 307 → login, APIs 401 JSON),
login + session + export verified against live MongoDB.

Every issue below was **fixed** as part of this pass unless explicitly marked "documented
tradeoff".

## A. Functional / technical issues

| # | Issue | Location | Cause | Fix | Validation |
|---|-------|----------|-------|-----|------------|
| 1 | Background-effect listeners (pointer, scroll, IntersectionObserver) ran in **light mode** too, and stamped `data-atlas-zone` on `<html>` while the visuals were hidden | `components/dark-experience/atlas-shell.tsx` | Effect not gated by resolved theme | Shell effect now mounts its listeners only when the resolved theme is dark (and tears them down on switch) | Toggled themes with DevTools performance recording; no listeners firing in light |
| 2 | Dark header content was wider than the page content (`max-width: 100%/100vw` overrides), so the header grid misaligned with every section below it | `globals.css` `.dark .atlas-site-header .container-wide` | Leftover full-bleed experiment | Overrides removed; header shares the same `container-wide` metrics in both themes | Visual check at 1280/1536px in both themes |
| 3 | Two conflicting `.dark body` background rules; the loser contained `background-attachment: fixed` (mobile paint hazard) and dead gradients | `globals.css` | Generation-1 rule never removed when the shell was added | Single `.dark body` rule; all background layering lives in the shell component | Grep shows one rule; visual check |
| 4 | `laboratory-scan` scanline animated **infinitely in light mode** on an invisible ::after (the element lives in the light-home branch) | `.dark-hero::after` in `globals.css`, used by `app/page.tsx` | Class survived from the first dark design | Rule, keyframe, and class usage deleted | Grep: no `dark-hero`/`laboratory-scan` remain |
| 5 | `project-system-card` given `transform-style: preserve-3d`, then overridden to `flat` in two later blocks | `globals.css` | Abandoned 3D-tilt experiment | All three rules deleted; card hover is border + shadow only | Grep |
| 6 | Duplicate `.atlas-page-title` / `.atlas-case-title` rules with `!important` font-size hacks fighting Tailwind utilities | `globals.css` (inside and outside `@layer`) | Specificity patching instead of fixing the markup | Titles now use clamp classes directly in markup; all `!important` rules removed | Grep: no `!important` in dark styles |
| 7 | Hero decorative CSS circle rendered **under** the canvas permanently (double visual); no real no-JS fallback | `dark-home-experience.tsx` + `.atlas-hero__fallback` | Fallback never conditioned on canvas mount | Client visual now renders a static SVG state-portrait before mount / without JS, replaced by the canvas after mount | Disabled JS: static SVG shows; enabled: canvas only |
| 8 | Hero title set in condensed uppercase at `leading-[.78]` — descender clipping, overflow risk with long names (patched globally with `overflow-x: clip`) | `dark-home-experience.tsx`, `globals.css` | Type treatment chosen for effect over correctness | New hero type: sentence case, `leading (0.92)`, safe clamp; global `overflow-x: clip` patch retained as a safety net but no longer load-bearing | Resized 320→1920px; no horizontal scroll |
| 9 | Route-change animation used `clip-path` + blur and replayed identically on back/forward navigation | `.route-frame` / `atlas-route-enter` | One-size route transition | Replaced with a 240 ms opacity/translate fade (compositor-only), disabled under reduced motion | Back/forward navigation check |
| 10 | `PageHeader` derived its section zone and number by string-sniffing the eyebrow text ("About" → wrong zone, "Experience" → `00`) | `components/page-header.tsx` | Convenience hack | Explicit `zone` and `index` props; every page passes real values | All inner pages render correct kicker/zone |
| 11 | Four orphaned components (~500 lines) shipped in the repo: `visuals/dark-visuals.tsx`, `visuals/quantum-field.tsx`, `visuals/bloch-sphere.tsx`, `content-blocks.tsx` + their dead CSS (`constellation-*`, `node-arrive`, `constellation-flow`) | `components/` | Superseded by newer visuals/markdown but never deleted | Deleted, along with their stylesheet blocks | Grep + build |
| 12 | Light home carried dozens of dead `dark:` classes (blinking cursor, lab-grid layer, "coherent" badge…) inside a `dark:hidden` wrapper | `app/page.tsx` | Left over from the pre-split single-markup design | All dead `dark:` variants stripped from the light branch | Grep on the wrapper |
| 13 | Fabricated interface data in the dark UI: `|ψ〉 0.742`, "State 00", "Research channel active", "SYS / Live", "Q-FIELD · 06 coordinates", map coordinates `22.57°N 88.36°E` | hero readout, header brand, shell, constellation | Fake-OS styling | All fabricated readouts removed; every label now shows real content (role, institute, availability, real area counts, real statuses) | Content review of every dark section |
| 14 | Research map detail panel showed raw enum values ("exploring") as status | `research-constellation.tsx` | Missing label map | Human labels ("Active work", "Exploring", "Foundational") | Visual check |
| 15 | Background shell painted a perspective-rotated "floor" grid, an arbitrary circuit SVG, a vignette, and fake coordinates — four painted layers of decoration unrelated to content | `atlas-shell.tsx` + CSS | Accumulated effects | Shell rebuilt: one zone-reactive field gradient + one flat dot lattice + film grain; scroll progress moved into the header as a hairline | DevTools paint profiling; single composited layer |
| 16 | Header brand rendered "SYS ▏NAME · Live" with a pulsing dot in dark | `site-header.tsx` | Fake-OS styling | Brand is the real name in both themes (mono treatment in dark), plus real availability shown on the hero instead | Visual check |

**Documented tradeoff (not a bug fix):** the home page intentionally renders two
theme-specific section trees (`dark:hidden` / `hidden dark:flex`) because the two layouts
are structurally different. Cost: duplicated home HTML (~20 KB). Accepted for layout
freedom; every inner page uses single markup. Content parity is guaranteed because both
trees render from the same MongoDB-backed props.

## B. Verified working (no action needed)

- MongoDB repositories, connection caching, and seed fallback; draft/archived exclusion on
  all public queries; revalidation after admin writes.
- Admin auth (login, logout, session expiry, middleware, per-action authorization), CRUD,
  reorder, duplicate, publish/unpublish, audit log, export ZIP (manifest + per-collection
  JSON + asset manifest verified by unzipping), import validation.
- Accessibility fundamentals: skip link, focus-visible states, keyboard-accessible research
  map (tab + arrow keys), reduced-motion kill-switch on all animation, semantic landmarks.
- Canvas lifecycle: DPR cap, off-screen pause, hidden-tab pause, reduced-motion static
  frame, cleanup (via `lib/use-canvas-animation.ts`).
- Sitemap, robots, JSON-LD, OG image, metadata from site settings.

## C. Design assessment (why the dark mode was redesigned)

The dark experience mixed **two incompatible generations**: inner pages still used the
first "laboratory" design (glowing panels, lab grids, blinking cursor, giant ghost
numerals), while the home page used a newer "atlas" design (editorial sections over a
fake-OS shell). Neither system was applied everywhere, so the site felt disconnected —
the exact complaint that triggered this audit. Specific failures, kept as a checklist for
future changes:

- Fake-OS framing (invented readouts, coordinates, "SYS" branding) — replaced with real data.
- Tron-floor perspective grid + vignette + scanline — replaced by one quiet zone-reactive field.
- Hero canvas buried behind a 92%-opacity gradient — the visual did nothing; now bounded
  and legible beside the text.
- Condensed uppercase mega-type — replaced with large sentence-case editorial type.
- Glass cards with backdrop blur — replaced with hairline-bordered surfaces.
- `!important` size hacks — replaced with explicit clamp utilities in markup.

The replacement concept is documented in `docs/DARK_MODE_DESIGN.md`; the reference
research in `docs/DARK_MODE_RESEARCH.md`.
