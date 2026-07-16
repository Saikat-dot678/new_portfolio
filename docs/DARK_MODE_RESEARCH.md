# Dark-Mode Design Research — July 2026

Web research performed before replacing the previous dark design. Nothing was copied;
the sources below were used to extract principles, which are listed with how each one
was adapted to this site.

## References studied

- Awwwards portfolio winners and the portfolio category gallery
  (awwwards.com/websites/portfolio) — recurring pattern in 2025–26 winners: **restraint in
  color, oversized-but-disciplined typography, one signature interaction** rather than many
  small effects.
- Muzli "100 Best Designer Portfolio Websites of 2026" — the strongest dark portfolios are
  typography-driven (bold type on near-black with a single high-contrast accent), not
  effect-driven.
- Brittany Chiang (brittanychiang.com) — canonical minimal dark developer portfolio:
  hairline structure, mono metadata, generous space, zero decorative canvases.
- Bruno Simon / experimental WebGL portfolios — memorable, but their lesson for an academic
  site is the *opposite* direction: one meaningful interactive object, everything else calm.
- Figma / UX Pilot / TheeDigital 2026 trend reports — three findings adopted:
  1. **Typography as storytelling**: oversized headlines carrying the visual identity.
  2. **Scroll storytelling**: motion used to pace content, not decorate it.
  3. **Dark design = contrast + restraint**: deep neutral fields, strong hierarchy, reduced
     visual noise — explicitly *not* neon-on-black dashboards.
- Scientific/AI research-lab landing pages — technical metadata presented as quiet mono
  captions beside strong editorial type; diagrams treated as figures, not ornaments.

## Principles extracted → how they were applied

| Principle (source pattern) | Application here |
|---|---|
| One accent, deep neutral base (Awwwards winners) | Single cyan accent; violet demoted to rare secondary; zone tints at ≤10% alpha |
| Oversized sentence-case editorial headings (Muzli 2026) | Section titles clamp up to ~4.5rem, hero name up to ~6.5rem, normal case, tight tracking, no clipping line-heights |
| One signature interactive object (Bruno Simon, inverted) | A single bounded quantum-state canvas in the hero; no site-wide particle field |
| Scroll storytelling (Figma trends) | CSS scroll-driven reveals (`animation-timeline: view()`) on section entries; sticky project copy beside scrolling schematics |
| Mono as metadata, not identity (research-lab sites) | JetBrains Mono only for dates, categories, statuses, figure captions |
| Hairline structure over glass (Chiang) | 1px low-alpha borders; backdrop blur removed from content surfaces |
| Section-specific atmosphere (award-site case theming) | One fixed background layer whose tint and focal point shift per section zone — no per-section canvases |
| Honest interfaces (all) | Every label in the dark UI is real data from MongoDB; all invented readouts removed |

## Anti-patterns confirmed by research (and removed from this site)

- Fake operating-system chrome (invented telemetry, coordinates, "SYS" branding)
- Perspective "tron floor" grids and vignettes
- Constant scanline/marquee motion
- Condensed uppercase mega-type with negative leading
- Glass cards with heavy backdrop blur
- Multiple simultaneous canvases / global particle backgrounds

Sources: [Awwwards portfolio gallery](https://www.awwwards.com/websites/portfolio/),
[Muzli top portfolios 2026](https://muz.li/blog/top-100-most-creative-and-unique-portfolio-websites-of-2025/),
[Figma web design trends](https://www.figma.com/resource-library/web-design-trends/),
[UX Pilot 2026 trends](https://uxpilot.ai/blogs/web-design-trends-2026),
[TheeDigital 2026 trends](https://www.theedigital.com/blog/web-design-trends),
[Colorlib developer portfolios](https://colorlib.com/wp/developer-portfolios/).
