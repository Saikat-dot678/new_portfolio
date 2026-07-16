# Dark Mode Research and Direction

## Goal

Redesign the dark side of the portfolio as a premium, content-led research experience without changing the light theme, the MongoDB content model, public URLs, admin workflows, or SEO behavior.

The dark experience should feel authored for a quantum-computing researcher rather than like a generic developer dashboard. Motion and visualization should explain relationships, system state, and progression through the work—not merely decorate the page.

## Audit of the Current Experience

### What is already strong

- Public content is server-rendered from MongoDB with resilient fallback content.
- The existing canvas lifecycle is responsible: it caps device pixel ratio, pauses outside the viewport and in hidden tabs, cleans up listeners, and produces a static reduced-motion frame.
- Project pages contain substantial research and engineering detail rather than thin marketing copy.
- Theme switching, responsive navigation, SEO metadata, and admin functionality already form a solid product shell.

### Dark-mode weaknesses observed

- The home hero uses a familiar two-column layout with a bordered visualization card. The visualization reads as a separate widget instead of the identity of the page.
- Dark contrast is overly restrained in several areas, reducing hierarchy and making the right side of the hero feel empty when animation is paused or slow to initialize.
- Projects are presented as equal-weight cards. This makes rigorous work feel like a collection of interchangeable tiles instead of a sequence of experiments with distinct systems and outcomes.
- The same card, grid, border, and fade-up grammar repeats across projects, research, and writing.
- The research constellation is visually suggestive but does not yet function as a useful, keyboard-operable way to explore research relationships.
- Navigation behaves like a conventional site header and does not communicate route or scroll state.
- Background graphics repeat the same generic technical-grid language instead of changing meaning with the content.
- Mobile compresses the desktop composition rather than establishing its own hierarchy. The large idea, supporting copy, and visual compete for the same narrow viewport.

## Reference Review

| Reference | Useful idea | Adaptation for this portfolio | Risk and mitigation |
| --- | --- | --- | --- |
| [Lusion Studio](https://www.lusionstudio.com/) and its [D&AD recognition](https://www.dandad.org/annual/2024/entry/professional/238109) | One memorable focal visual, oversized editorial type, sparse navigation, motion with a clear authored point of view | Make one quantum-state field the hero's spatial anchor and let type overlap it, rather than stacking several unrelated effects | A showreel-style treatment can overpower academic content; the field remains abstract and secondary to readable research information |
| [Q-CTRL](https://q-ctrl.com/) | Complex quantum topics are organized around audiences, credible proof, and concrete applications | Use numbered research areas, visible project relationships, status, system architecture, and results rather than decorative quantum language | Avoid product-marketing tone by preserving the researcher's own summaries and project detail |
| [IBM Quantum](https://www.ibm.com/quantum) and its [Red Dot case study](https://www.red-dot.org/project/ibm-quantum-72980) | Modular scientific communication can remain intuitive when navigation and content hierarchy are simplified | Pair rigorous schematics and terminology with short labels, progressive disclosure, and strong reading order | Too much modularity can recreate a dashboard; use broad editorial bands instead of dense panels |
| [Linear's design refresh](https://linear.app/now/behind-the-latest-design-refresh) | Navigation can recede, structure can be felt without constant borders, and emphasis should be earned | Use softer separators, tonal depth, typography, spacing, and state changes instead of enclosing every item in a card | Low contrast can become inaccessible; text and controls keep explicit WCAG-conscious contrast and visible focus states |
| [CSS Design Awards: Website of the Year 2025](https://www.cssdesignawards.com/woty2025/) | Current portfolio work favors distinct art direction, confident scale shifts, and narrative transitions | Give the dark experience a specific atlas/instrument identity while keeping interaction familiar | Award-site patterns often overuse scroll effects; no scroll hijacking, hidden cursor, or interaction required to reveal essential content |
| [W3C: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions) | Non-essential motion triggered by interaction needs a reduced-motion path | Disable parallax, interpolation, and looping animation under `prefers-reduced-motion`; preserve state and information in a static composition | None; reduced motion is treated as a first-class design state |
| [Next.js lazy loading guidance](https://nextjs.org/docs/app/guides/lazy-loading) | Client-only code can be deferred while server components retain fast content rendering | Keep content server-rendered and dynamically load the single canvas experience only where it is useful | Prevent a blank visual state with a meaningful CSS/SVG fallback composition |

## Chosen Concept: Quantum Research Atlas

The page becomes a navigable field of research rather than a simulated operating system. A quiet global layer supplies coordinates, circuit paths, and a changing spectral glow. Each content zone changes the field's state:

- **Hero / State 00:** identity, research direction, availability, and one integrated quantum-state visualization.
- **Projects / Experiments 01:** numbered, full-width systems with problem, architecture, stack, status, and a clear path into the case study.
- **Research / Coordinates 02:** a focusable atlas whose nodes expose descriptions, topics, and related work.
- **Writing / Signals 03:** a restrained publication stream designed for reading rather than another card grid.
- **Contact / Open Channel 04:** a resolved, calm final state with direct contact routes.

This is not a fake terminal or sci-fi control panel. The instrument language is limited to useful state, coordinate, and architecture cues. The research content remains the primary interface.

## Visual System

### Color

- Base: near-black navy with a subtle blue bias, not pure black.
- Primary text: cool near-white; secondary text remains clearly readable.
- Cyan marks active state and navigation.
- Violet marks probability, research relationships, and secondary depth.
- Warm amber is reserved for status or a single contrasting signal.
- Surfaces are mostly transparent tonal shifts. Borders appear only where they clarify interaction or grouping.

### Typography

- Display type scales aggressively in the hero and section numerals.
- Body copy retains a comfortable measure and line height.
- Monospace is used for compact state labels, metadata, coordinates, and technology—not for long prose.
- Project titles and case-study links carry more visual weight than category chrome.

### Background and depth

- One fixed, non-interactive atlas layer sits behind dark pages.
- CSS gradients, paths, and a restrained grid establish depth without another animation runtime.
- The active content zone changes accent position and tone using a root data attribute.
- The hero canvas is the only continuously animated visualization on the home page.

## Motion System

- Micro-interactions: roughly 160–240 ms for focus, hover, underline, and control state.
- Section transitions: roughly 450–700 ms using opacity, clipping, and small transforms.
- Canvas motion: continuous but low velocity, with pointer input affecting phase rather than chasing the cursor.
- Scroll behavior: native scrolling only. Scroll progress is shown, but the page never hijacks wheel or touch input.
- Page navigation: use the browser View Transition API when available; otherwise links navigate normally.
- Reduced motion: eliminate looping/interpolated motion and render a stable representative state. Essential content is never dependent on animation.

## Responsive Strategy

- Desktop uses spatial overlap and generous negative space.
- Tablet reduces the hero field and keeps project architecture beside or behind the project narrative only when legible.
- Mobile establishes a new hierarchy: identity first, status and actions second, visual field as a bounded atmospheric layer, then content.
- Research nodes become a horizontally scrollable/stacked set of real buttons with a persistent detail panel.
- Project architecture remains visible but loses sticky/overlap behavior on narrow screens.
- Touch targets remain at least 44px where controls are compact.

## Accessibility and Performance Decisions

- Retain semantic headings, landmarks, native links, and buttons.
- Give every interactive research node visible focus, useful accessible text, and arrow-key navigation in addition to normal tab order.
- Decorative canvases and background paths are hidden from assistive technology; equivalent content remains in the document.
- Do not add Three.js/WebGL for this iteration. There is no 3D asset or spatial task that justifies its bundle and GPU cost. A deterministic 2D state field communicates interference, orbit, and entanglement more directly and uses the project's existing guarded canvas lifecycle.
- Defer the hero canvas with a static fallback. Keep all portfolio content in server components.
- Avoid filters and large blur layers on mobile where possible, and reduce visual density based on viewport size.

## Success Criteria

- Dark mode has a distinct, coherent research identity; light mode remains visually and functionally unchanged.
- The first viewport communicates name, focus, credibility, and a clear next action without a long introduction.
- Projects read as distinct experiments and expose architecture before the user opens a case study.
- Research exploration works with mouse, keyboard, and touch.
- Mobile feels composed rather than compressed.
- Reduced-motion mode is complete and visually intentional.
- Existing MongoDB content, admin tools, route structure, metadata, and public SEO remain intact.
- Lint, type checks, and production build pass.
