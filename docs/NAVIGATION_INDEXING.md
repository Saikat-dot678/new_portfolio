# Navigation & Section Indexing

One source of truth drives every place a navigation index appears, so the dark header,
footer, mobile menu, and page-header section index can never disagree.

## Canonical source

`lib/navigation.ts` is the single module.

- **`buildNavigation(navigation: NavigationDoc[]): IndexedNavItem[]`** — takes the published
  navigation documents (already sorted by the service layer in canonical order) and assigns
  each a stable two-digit `index` by position. It also exposes `showInHeader`,
  `showInMobile`, and `showInFooter` derived from each item's `showDesktop` / `showMobile`
  flags.
- **`findActiveNav(pathname, items)`** — resolves the active item by exact match or an
  intentional nested-route prefix.
- **`activeIndex(pathname, items)`** — the active item's index, or `null` off-nav.
- **`formatIndex(position)`** — the canonical `"01"` format.

The navigation itself is MongoDB-backed (`navigationItems` collection) with a safe bundled
fallback (`lib/content/fallback.ts`) when the database is unreachable.

## Index format

Two digits, zero-padded, no punctuation: `01`, `02`, `03`, … Used identically everywhere.
The index is always rendered inside an `aria-hidden` span so screen readers announce the
link label, not the decorative number.

## Route-matching rules

`findActiveNav` (and `activeIndex`):

- Ignores query strings and hash fragments (`usePathname()` already excludes them).
- Matches a nav item when `path === href` **or** `path` starts with `href + "/"`.
- The **longest** matching href wins, so similar names never produce false positives.
- Skips external links and any href not starting with `/`.
- Trailing slashes are normalized.

Consequences:

- `/projects` and `/projects/[slug]` → **Projects**.
- `/writing/[slug]` → **Writing**.
- `/admin` and utility routes are not in the nav, so they receive **no** index.
- A route off the primary nav renders no section index (never `00` or `undefined`).

The header computes the active item once with `findActiveNav` and compares by href, instead
of weak `pathname.includes()` checks.

## Where the index appears

| Surface | Component | Filter | Index source |
| --- | --- | --- | --- |
| Dark desktop header | `components/site-header.tsx` | `showInHeader` | `buildNavigation` |
| Mobile menu | `components/site-header.tsx` | `showInMobile` | `buildNavigation` |
| Dark footer | `components/site-footer.tsx` | `showInFooter` | `buildNavigation` |
| Page-header section index (dark) | `components/route-index.tsx` via `PageHeader` | active route | `useSectionIndex()` |

`RouteIndex` reads the indexed nav from `NavigationProvider` (wired in
`components/public-chrome.tsx`) and shows the current route's index — so inner pages never
hardcode a number. The light academic header does not display indexes and is unchanged.

## Global vs. local indexes

These are **separate systems** and never share code:

- **Global route index** — `lib/navigation.ts` (documented above).
- **Local page-section index** — e.g. the dark home's "01 Selected work / 02 Research", or
  the numbered research-area cards on `/research`. Derived from local display order.
- **Project case-study steps** — the "01 Overview / 02 Problem …" numbering inside a project
  detail page (`app/projects/[slug]/page.tsx`), commented as local.
- **Admin sidebar numbering** — `components/admin/admin-shell.tsx`, commented as local; the
  admin panel never shows a public route index.

## MongoDB navigation behaviour

- Reordering items in the admin panel changes canonical order, which updates the index in
  the header and footer together on the next revalidation.
- Hidden items (`showDesktop`/`showMobile` false) are omitted from that surface but keep
  their canonical index, so header and footer agree on every shared item.
- External links open in a new tab and are never treated as the active route.
- Draft/archived navigation items are excluded by the public query.
- If the database is unavailable, the bundled fallback navigation is used, so indexes never
  render broken.

## Adding or reordering navigation items

1. Edit navigation in the admin panel (`/admin/content/navigation`) — set label, href,
   external flag, and desktop/mobile visibility.
2. Order is the `order` field; drag/duplicate/reorder there.
3. Header, footer, mobile menu, and page-section indexes update automatically — no code
   change and no per-page index to maintain.
4. Keep hrefs as site-relative paths (`/research`) for internal items so route matching and
   the section index work.
