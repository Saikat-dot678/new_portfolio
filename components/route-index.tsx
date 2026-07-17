"use client";

import { useSectionIndex } from "./navigation-context";

/**
 * The current route's global section index ("01"…), derived from the
 * centralized navigation. Renders nothing when the route is off-nav (e.g. a
 * dynamic slug page whose parent still resolves, or a utility route), so no
 * "00"/undefined placeholder ever appears.
 */
export function RouteIndex() {
  const index = useSectionIndex();
  if (!index) return null;
  return <span aria-hidden="true">{index}</span>;
}
