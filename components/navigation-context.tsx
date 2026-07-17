"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { activeIndex, type IndexedNavItem } from "@/lib/navigation";

/**
 * Makes the centralized indexed navigation available to client components
 * rendered inside inner routes (chiefly the dark page-header section index),
 * so they never hardcode an index that can drift from the nav order.
 */
const NavigationContext = createContext<IndexedNavItem[]>([]);

export function NavigationProvider({ items, children }: { items: IndexedNavItem[]; children: ReactNode }) {
  return <NavigationContext.Provider value={items}>{children}</NavigationContext.Provider>;
}

export function useNavigationItems(): IndexedNavItem[] {
  return useContext(NavigationContext);
}

/** The current route's global section index ("01"…) or null if off-nav. */
export function useSectionIndex(): string | null {
  const items = useNavigationItems();
  const pathname = usePathname();
  return activeIndex(pathname, items);
}
