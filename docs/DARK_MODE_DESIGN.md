# Dark-mode design: Quantum Research Atlas

The dark identity is a navigable research field, not a recolored version of the light academic monograph and not a simulated operating system. The experience moves through five observable states: identity, projects, research, writing, and contact. Each state changes the global field while the content remains conventional, semantic, and easy to navigate.

Research and reference rationale is recorded separately in [`DARK_MODE_RESEARCH.md`](./DARK_MODE_RESEARCH.md).

## Experience architecture

### Global atlas layer

`components/dark-experience/atlas-shell.tsx` provides the fixed dark backdrop for every public route:

- a CSS perspective coordinate plane;
- low-contrast SVG system paths and nodes;
- a section-sensitive spectral glow;
- pointer phase input on fine-pointer devices;
- a two-pixel native-scroll progress indicator.

Sections declare `data-atlas-zone` values. A scoped `IntersectionObserver` updates the root state to `hero`, `projects`, `research`, `writing`, or `contact`. Scroll and pointer values are written to CSS custom properties inside `requestAnimationFrame`, so they do not cause React renders. Admin routes never mount the shell.

### Home experience

`components/dark-experience/dark-home-experience.tsx` is the dark-only home composition. The original light home remains in `app/page.tsx` and is hidden only when the dark theme is active.

- Hero: oversized identity, short research position, primary actions, current status, social routes, and one integrated state field.
- Focus: current inquiries presented as live research vectors rather than another card row.
- Projects: full-width numbered experiments with visible architecture, problem, result, status, stack, and case-study route.
- Research: an interactive coordinate map connected to the same MongoDB research and project documents used by the textual pages.
- Writing: a restrained note stream optimized for title and description scanning.
- Contact: a large final statement and direct email route.

Home-section visibility and order still come from `settings.homeSections` in MongoDB.

### Navigation and route transitions

The existing header remains semantic and responsive, but dark mode reduces it to a quiet system rail with numbered routes, active-route signal, compact identity, admin access, and the existing theme switch. Mobile navigation remains a real button-controlled menu with body-scroll locking.

Public route content receives a short opacity/clip entrance via `components/public-chrome.tsx`. Theme switching continues to use the browser View Transition API when it exists. Both behaviors reduce to immediate state changes when reduced motion is requested.

### Inner pages

`components/page-header.tsx` adds large route numerals, stronger title scale, and zone-aware background state in dark mode. `/projects` uses `components/dark-experience/dark-project-index.tsx` instead of the light card grid. Project details retain their complete report structure while gaining a larger case-study opening and more deliberate section rhythm.

## Visualization tools and implementation

No downloaded 3D models, stock imagery, image-generation assets, Three.js, or motion library are used.

### Quantum state field

`components/dark-experience/quantum-state-field.tsx` draws one deterministic 2D canvas:

- Bloch-sphere and orbital geometry;
- interference/phase contours;
- a slowly evolving state vector;
- probability projection and paired orbital nodes;
- small pointer-derived phase changes.

`components/dark-experience/quantum-state-visual.tsx` gates and dynamically imports the canvas only after hydration and only in dark mode. A CSS orbital construction remains visible before the canvas arrives or if canvas execution fails.

The implementation deliberately reuses `lib/use-canvas-animation.ts`. That lifecycle:

- caps device pixel ratio at 2;
- uses `ResizeObserver` for accurate sizing;
- pauses outside the viewport and while the tab is hidden;
- cleans up animation frames, observers, pointer handlers, and media-query listeners;
- renders one stable frame for `prefers-reduced-motion`.

A WebGL/Three.js scene was rejected for this iteration because there is no spatial model-selection task or 3D asset that would communicate the work better. The 2D field expresses the relevant state concepts with lower bundle, GPU, and disposal cost.

### Research atlas

`components/visuals/research-constellation.tsx` is now an interaction rather than an ornament:

- every research node is a native button;
- tab order reaches every node;
- arrow keys move focus around the coordinate set;
- focus, hover, click, and touch all select a coordinate;
- the live detail panel exposes the question, description, stage, topics, and real related-project links;
- mobile replaces the spatial graph with a stable button grid and detail panel.

The complete textual research list still follows on `/research`, so the visualization is never the only way to access information.

### Project schematics

Existing generated SVG diagrams from `components/project-diagram.tsx` are reused as architecture previews. They are server-rendered, resolution-independent, content-specific, and carry accessible titles/captions. Dark wrappers remove the generic card treatment and place each diagram inside the experiment narrative.

## Responsive behavior

- Desktop uses overlap, sticky project copy, and broad spatial relationships.
- Tablet reduces visual scale while preserving the side-by-side research atlas where it remains legible.
- Mobile establishes a separate reading order: identity, actions, status, then content. The canvas becomes atmospheric rather than structural.
- Sticky project copy and spatial map positioning are removed on narrow screens.
- Compact controls retain visible focus and practical touch sizes.
- Global horizontal overflow is clipped defensively; architecture diagrams keep their own intentional horizontal scrolling when a schematic cannot remain legible at phone width.

## Accessibility and motion

- Essential content is server-rendered semantic HTML.
- Decorative canvas and shell paths are `aria-hidden` and non-interactive.
- The research atlas announces state changes without trapping focus.
- Focus-visible styling remains explicit throughout the public UI.
- Native scrolling is never intercepted or eased by JavaScript.
- `prefers-reduced-motion` disables route entrances, continuous status pulsing, view-timeline reveals, pointer parallax, and canvas looping.
- The static reduced-motion composition preserves the same hierarchy and information.

## Data, admin, and SEO integration

The redesign introduces no new content source. Profile, settings, navigation, projects, research areas, and writing remain loaded through `lib/content/public-site.ts` from the existing MongoDB service with fallback behavior unchanged.

Admin routes are excluded from `PublicChrome`, so the atlas shell and dark public styling do not affect the CMS. Existing metadata generators, canonical URLs, JSON-LD, sitemap, robots behavior, public route structure, and project slugs remain unchanged.

## Extension guidance

Future visual additions should earn their runtime cost. A WebGL object is appropriate only if rotating, separating, or exploring it helps explain an actual system. If one is introduced, it should be dark-only and dynamically imported, provide the current 2D composition as a fallback, cap DPR, lower mobile quality, stop off-screen work, handle context loss, and explicitly dispose geometries, materials, textures, controls, and listeners.
