# Responsive Design

The desktop composition is the visual reference and is unchanged. Responsive work is done
with breakpoint overrides, media queries, and touch adaptations that apply **below** the
desktop breakpoints — no separate mobile pages, no duplicated content. All layouts render
from the same MongoDB-backed content.

## Breakpoints

Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. The public site
switches between the mobile drawer nav and the desktop nav at `lg`. The admin panel switches
between the drawer sidebar and the fixed sidebar at `lg`.

## Navigation (mobile)

`components/site-header.tsx`:

- Menu button is 44×44 CSS px (`h-11 w-11`), with an accessible `aria-label` and
  `aria-expanded`/`aria-controls`.
- Opening locks background scroll, supports **Escape** to close, and restores focus to the
  toggle on close. The menu closes on route change and after selecting an item.
- The panel scrolls internally (`max-h-[calc(100dvh-4rem)]`, `.scrollbar-hidden`) with
  bottom safe-area padding, so it never clips or overflows the viewport.
- Dark-mode section indexes appear in the menu from the centralized nav.

## Scrollbar system

Reusable utilities in `app/globals.css`:

- **`.scrollbar-hidden`** — hides the bar (Firefox `scrollbar-width: none`, WebKit
  `::-webkit-scrollbar { display: none }`, legacy `-ms-overflow-style`). Scrolling by wheel,
  trackpad, touch, and keyboard is unaffected. Applied to the mobile menu, admin sidebar,
  project schematic scroll area, and markdown code blocks.
- **`.scrollbar-thin`** — a subtle, theme-aware thin bar for regions where scroll position
  aids usability (admin content tables, the admin markdown preview).
- The **document** scrollbar is refined (thin, theme-coloured) rather than hidden, so the
  page's scroll position stays discoverable.

`html`/`body` never get a global `overflow: hidden`, and `overflow-x` is not used to conceal
layout bugs. Wide content (project diagrams `min-w-[480px]`, admin tables `min-w-[680px]`)
scrolls inside its own contained region, so it never widens the page.

## Touch adaptations

- No essential action is hover-only. The research map selects on **tap** (`onClick`) and via
  keyboard (Tab + arrow keys); hover is an enhancement. Project previews show their key
  information (problem, result, tech, status) inline without hover.
- Touch targets on interactive controls meet ~44 px.
- Pointer-reactive effects are skipped on coarse pointers.

## Typography

Dark hero and section titles use `clamp()` so large headings never overflow narrow screens
while desktop sizing is preserved. Long values wrap (`overflow-wrap: anywhere` on the hero
status panel); code blocks scroll horizontally inside their box; the desktop type scale is
untouched.

## Forms & inputs

- On viewports ≤640 px, inputs/selects/textareas use a ≥16 px font so iOS Safari does not
  auto-zoom on focus (desktop keeps its smaller visual sizing).
- Public contact form and admin forms are single-column and full-width on mobile; labels,
  errors (`role="alert"`), and save controls stay visible above the virtual keyboard.
- Admin content lists become horizontally scrollable cards/tables with a thin scrollbar;
  the desktop sidebar is unchanged and becomes a focus-managed drawer on mobile.

## Dark visual effects on mobile

The dark background is a CSS-only system (`space-shell`): zone-tinted radial field + dot
lattice + grain — no canvas, cheap to paint. The single canvas (the hero quantum-state
portrait, `lib/use-canvas-animation.ts`) is:

- device-pixel-ratio capped (≤2),
- paused when off-screen (IntersectionObserver) and when the tab is hidden (Visibility API),
- rendered as a single static frame under `prefers-reduced-motion`,
- backed by a static SVG portrait before mount / without JavaScript / if canvas is
  unavailable.

Pointer-driven parallax in the shell and research map is disabled for coarse pointers and
reduced motion. The mobile dark side keeps its identity without high idle GPU use.

## Safe areas

Page gutters honour `env(safe-area-inset-left/right)` via `max()`, and the mobile menu adds
`env(safe-area-inset-bottom)` padding, so content clears notches and rounded corners.
`dvh`/`svh`-aware heights are used for full-height mobile regions instead of `100vh`.

## Tested widths

320, 360, 375, 390, 412, 430, 480, 640, 768, 820, 1024, 1280+ — portrait and landscape.
Covers small/current Android phones, iPhones, tablets, narrow foldable-like displays, and
touchscreen laptops, in both light and dark themes, with mouse, keyboard, and touch.

## Known limitations

- Scroll-driven section reveals need `animation-timeline: view()` (Chromium 115+); other
  engines show content immediately with no reveal.
- The theme cross-fade uses the View Transitions API; without it the switch is instant.
- The research map is richest on pointer devices; on touch it is a tap-selectable node grid
  with the same MongoDB-backed detail panel, and `/research` always carries the full textual
  list.
