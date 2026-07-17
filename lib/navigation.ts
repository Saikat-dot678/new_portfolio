import type { NavigationDoc } from "@/lib/content/schemas";

/**
 * Centralized navigation + section-index model — the single source of truth
 * for the dark header, footer, mobile menu, and page-header section index.
 *
 * The index is derived from the canonical published navigation order (the
 * order the admin panel stores and the service layer sorts by), NOT from any
 * local component array position. Every surface therefore shows the same
 * number for the same route, and reordering in the admin panel updates all of
 * them together.
 *
 * This is a GLOBAL route index. It is intentionally separate from:
 *  - local page-section indexes (e.g. the dark home's "01 Selected work"),
 *  - project case-study step numbers,
 *  - the admin sidebar's own ordering.
 * Those local systems are named clearly where they are used and never consume
 * this module.
 */

export interface IndexedNavItem {
  label: string;
  href: string;
  external: boolean;
  /** Two-digit global index, e.g. "01". Stable across surfaces. */
  index: string;
  showInHeader: boolean;
  showInMobile: boolean;
  showInFooter: boolean;
}

/** Format a 1-based position as the canonical two-digit index ("01", "02", …). */
export function formatIndex(position: number): string {
  return String(position).padStart(2, "0");
}

/**
 * Build the indexed navigation from published navigation documents.
 * The index counts every published item in canonical order, so header and
 * footer never disagree even when one surface hides an item.
 */
export function buildNavigation(navigation: NavigationDoc[]): IndexedNavItem[] {
  return navigation.map((item, i) => ({
    label: item.label,
    href: item.href,
    external: item.external,
    index: formatIndex(i + 1),
    showInHeader: item.showDesktop,
    showInMobile: item.showMobile,
    showInFooter: item.showDesktop || item.showMobile,
  }));
}

/**
 * Resolve the active internal nav item for a pathname using exact match or an
 * intentional nested-route prefix (so `/projects/x` activates `/projects`).
 * `usePathname()` already excludes query and hash. External links, non-path
 * hrefs, and routes outside the nav (e.g. `/admin`) never match — the longest
 * matching href wins so similar names don't produce false positives.
 */
export function findActiveNav(pathname: string, items: IndexedNavItem[]): IndexedNavItem | null {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  let best: IndexedNavItem | null = null;
  for (const item of items) {
    if (item.external || !item.href.startsWith("/")) continue;
    if (item.href === "/") {
      if (path === "/") best = best ?? item;
      continue;
    }
    if (path === item.href || path.startsWith(`${item.href}/`)) {
      if (!best || item.href.length > best.href.length) best = item;
    }
  }
  return best;
}

/** Convenience: the active item's global index for a pathname, or null. */
export function activeIndex(pathname: string, items: IndexedNavItem[]): string | null {
  return findActiveNav(pathname, items)?.index ?? null;
}
